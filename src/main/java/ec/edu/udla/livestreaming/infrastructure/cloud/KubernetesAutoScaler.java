package ec.edu.udla.livestreaming.infrastructure.cloud;

import ec.edu.udla.livestreaming.infrastructure.kafka.ISuscriptorEventos;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Component;

/**
 * Clase UML: «hpa autoscaler» KubernetesAutoScaler implements ISuscriptorEventos
 * Optimiza el rendimiento de los servidores de aplicaciones Spring Boot con configuraciones de auto-escalado.
 */
@Component
public class KubernetesAutoScaler implements ISuscriptorEventos {

    private final String namespace = "livestream-springboot-k8s";
    private final int minPods = 2;
    private final int maxPods = 10;
    private final int umbralCpuPorcentaje = 70;
    private final List<PodContenedor> podsActivos = new CopyOnWriteArrayList<>();
    private final List<Map<String, Object>> historialEscalado = new CopyOnWriteArrayList<>();
    private int espectadoresActuales = 26;
    private int streamsActuales = 1;

    public KubernetesAutoScaler() {
        podsActivos.add(new PodContenedor(1, 28, 12));
        podsActivos.add(new PodContenedor(2, 31, 14));
    }

    @Override
    @SuppressWarnings("unchecked")
    public synchronized void onEventoRecibido(String topico, Map<String, Object> evento) {
        Object raw = evento.get("payload");
        if (!(raw instanceof Map<?, ?>)) return;
        Map<String, Object> payload = (Map<String, Object>) raw;
        String accion = String.valueOf(payload.getOrDefault("accion", ""));

        if ("STREAM_STARTED".equals(accion)) {
            int streams = payload.get("streamsActivos") instanceof Number n ? n.intValue() : streamsActuales;
            evaluarCargaYEscalar(espectadoresActuales + 45, Math.max(1, streams));
        } else if ("VOD_READY_STREAM_ENDED".equals(accion)) {
            int streams = payload.get("streamsActivos") instanceof Number n ? n.intValue() : 0;
            int nuevaAudiencia = streams == 0 ? 10 : Math.max(25, (int) Math.round(espectadoresActuales * 0.5));
            evaluarCargaYEscalar(nuevaAudiencia, streams);
        }
    }

    public synchronized Map<String, Object> evaluarCargaYEscalar(int espectadores, int streams) {
        this.espectadoresActuales = Math.max(0, espectadores);
        this.streamsActuales = Math.max(0, streams);

        int unidadesCarga = this.espectadoresActuales + this.streamsActuales * 65;
        int podsIdeales = (int) Math.ceil(unidadesCarga / 120.0);
        int objetivo = Math.min(maxPods, Math.max(minPods, podsIdeales));

        int prevCount = podsActivos.size();
        if (objetivo != prevCount) {
            String direccion = objetivo > prevCount
                    ? "SCALE_UP (Auto-Escalado Horizontal)"
                    : "SCALE_DOWN (Optimización de Recursos)";
            escalarReplicas(objetivo, String.format("%s: %d espectadores / %d streams",
                    direccion, espectadoresActuales, streamsActuales));
        }

        int conexionesPorPod = podsActivos.isEmpty() ? 0 : (int) Math.round((double) espectadoresActuales / podsActivos.size());
        int cpuPromedio = Math.min(92, Math.max(16,
                (int) Math.round((unidadesCarga / (podsActivos.size() * 165.0)) * 100.0)));

        for (int i = 0; i < podsActivos.size(); i++) {
            int jitter = (i % 2 == 0) ? 3 : -2;
            podsActivos.get(i).actualizarMetricas(cpuPromedio + jitter, conexionesPorPod);
        }
        return obtenerEstadoKubernetes();
    }

    public synchronized void escalarReplicas(int cantidad, String razon) {
        int objetivo = Math.min(maxPods, Math.max(minPods, cantidad));
        int anterior = podsActivos.size();

        while (podsActivos.size() < objetivo) {
            podsActivos.add(new PodContenedor(podsActivos.size() + 1, 48, 35));
        }
        while (podsActivos.size() > objetivo) {
            podsActivos.remove(podsActivos.size() - 1);
        }

        if (objetivo != anterior) {
            Map<String, Object> ev = new LinkedHashMap<>();
            ev.put("deReplicas", anterior);
            ev.put("aReplicas", objetivo);
            ev.put("razon", razon);
            ev.put("timestamp", Instant.now().toString());
            historialEscalado.add(0, ev);
            while (historialEscalado.size() > 15) {
                historialEscalado.remove(historialEscalado.size() - 1);
            }
        }
    }

    public synchronized Map<String, Object> obtenerEstadoKubernetes() {
        double avgCpu = podsActivos.stream()
                .mapToInt(PodContenedor::getUsoCpuPorcentaje)
                .average()
                .orElse(25.0);

        Map<String, Object> estado = new LinkedHashMap<>();
        estado.put("namespace", namespace);
        estado.put("politicaHPA", String.format("Min=%d / Max=%d Pods (Target CPU %d%%)",
                minPods, maxPods, umbralCpuPorcentaje));
        estado.put("replicasActivas", podsActivos.size());
        estado.put("minPods", minPods);
        estado.put("maxPods", maxPods);
        estado.put("cpuPromedioPorcentaje", (int) Math.round(avgCpu));
        estado.put("espectadoresTotales", espectadoresActuales);
        estado.put("streamsActivos", streamsActuales);
        estado.put("pods", new ArrayList<>(podsActivos));
        estado.put("historialEscalado", new ArrayList<>(
                historialEscalado.subList(0, Math.min(6, historialEscalado.size()))));
        return estado;
    }

    public int getMinPods() { return minPods; }
    public List<PodContenedor> getPodsActivos() { return new ArrayList<>(podsActivos); }
}
