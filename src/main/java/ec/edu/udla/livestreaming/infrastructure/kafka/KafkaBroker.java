package ec.edu.udla.livestreaming.infrastructure.kafka;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/**
 * Clase UML: «pub-sub broker» KafkaBroker
 * Gestiona tópicos particionados y distribuye mensajes bajo el patrón Publish-Subscribe.
 */
@Component
public class KafkaBroker {

    private static class TopicoMetadata {
        final String nombre;
        final int particiones;
        final AtomicInteger offsetActual = new AtomicInteger(0);
        final List<Map<String, Object>> eventos = new CopyOnWriteArrayList<>();

        TopicoMetadata(String nombre, int particiones) {
            this.nombre = nombre;
            this.particiones = particiones;
        }
    }

    private final String clusterId = "kafka-springboot-cluster-prod";
    private final Map<String, TopicoMetadata> topicos = new ConcurrentHashMap<>();
    private final Map<String, List<ISuscriptorEventos>> suscriptores = new ConcurrentHashMap<>();
    private final AtomicInteger totalMensajesProcesados = new AtomicInteger(0);
    private final List<Map<String, Object>> eventosRecientes = new CopyOnWriteArrayList<>();

    public KafkaBroker() {
        crearTopico("stream.av", 6);
        crearTopico("stream.chat", 4);
        crearTopico("stream.ads", 2);
        crearTopico("stream.lifecycle", 3);
    }

    public void crearTopico(String nombre, int particiones) {
        topicos.computeIfAbsent(nombre, k -> new TopicoMetadata(k, particiones));
        suscriptores.computeIfAbsent(nombre, k -> new CopyOnWriteArrayList<>());
    }

    public void suscribir(String topico, ISuscriptorEventos sub) {
        crearTopico(topico, 3);
        suscriptores.get(topico).add(sub);
    }

    public Map<String, Object> publicar(String topico, String clave, Map<String, Object> payload) {
        crearTopico(topico, 3);
        TopicoMetadata meta = topicos.get(topico);

        String safeKey = (clave != null && !clave.isBlank()) ? clave : "broadcast";
        int particion = Math.abs(safeKey.hashCode()) % meta.particiones;
        int offset = meta.offsetActual.getAndIncrement();

        Map<String, Object> sobreEvento = new LinkedHashMap<>();
        String idEvento = "kfk_" + UUID.randomUUID().toString().substring(0, 8);
        String now = Instant.now().toString();
        sobreEvento.put("idEvento", idEvento);
        sobreEvento.put("topico", topico);
        sobreEvento.put("particion", particion);
        sobreEvento.put("offset", offset);
        sobreEvento.put("clave", safeKey);
        sobreEvento.put("payload", payload);
        sobreEvento.put("timestamp", now);

        meta.eventos.add(sobreEvento);
        while (meta.eventos.size() > 80) {
            meta.eventos.remove(0);
        }

        totalMensajesProcesados.incrementAndGet();

        Map<String, Object> resumenItem = new LinkedHashMap<>();
        resumenItem.put("idEvento", idEvento);
        resumenItem.put("topico", topico);
        resumenItem.put("particion", particion);
        resumenItem.put("offset", offset);
        resumenItem.put("clave", safeKey);
        resumenItem.put("resumen", resumirPayload(topico, payload));
        resumenItem.put("timestamp", now);

        eventosRecientes.add(0, resumenItem);
        while (eventosRecientes.size() > 35) {
            eventosRecientes.remove(eventosRecientes.size() - 1);
        }

        List<ISuscriptorEventos> listaSubs = suscriptores.get(topico);
        if (listaSubs != null) {
            for (ISuscriptorEventos consumidor : listaSubs) {
                consumidor.onEventoRecibido(topico, sobreEvento);
            }
        }
        return sobreEvento;
    }

    private String resumirPayload(String topico, Map<String, Object> payload) {
        if (payload == null) return "";
        if ("stream.av".equals(topico)) {
            int kb = payload.get("bytes") instanceof Number n ? (n.intValue() / 1024) : 512;
            return String.format("Chunk #%s %s (%s, %d KB)",
                    payload.get("secuencia"), payload.get("tipoMultiEstructurado"), payload.get("codec"), kb);
        }
        if ("stream.chat".equals(topico)) {
            String txt = String.valueOf(payload.getOrDefault("textoOriginal", ""));
            if (txt.length() > 42) txt = txt.substring(0, 42);
            return String.format("%s: \"%s\"", payload.get("autorNombre"), txt);
        }
        if ("stream.ads".equals(topico)) {
            return String.format("Impresión Google Ads (%s) • Total=%s",
                    payload.get("idAnuncio"), payload.get("impresionesTotales"));
        }
        return String.format("%s (%s)",
                payload.getOrDefault("accion", "EVENTO_LIFECYCLE"),
                payload.getOrDefault("idStream", ""));
    }

    public Map<String, Object> obtenerEstadoKafka() {
        List<Map<String, Object>> resumenTopicos = new ArrayList<>();
        for (String nombre : List.of("stream.av", "stream.chat", "stream.ads", "stream.lifecycle")) {
            TopicoMetadata info = topicos.get(nombre);
            if (info != null) {
                Map<String, Object> t = new LinkedHashMap<>();
                t.put("nombre", info.nombre);
                t.put("particiones", info.particiones);
                t.put("mensajesPublicados", info.offsetActual.get());
                t.put("suscriptoresActivos", suscriptores.getOrDefault(nombre, List.of()).size());
                resumenTopicos.add(t);
            }
        }
        Map<String, Object> estado = new LinkedHashMap<>();
        estado.put("clusterId", clusterId);
        estado.put("patron", "Publish-Subscribe (Java Spring Boot)");
        estado.put("totalMensajesProcesados", totalMensajesProcesados.get());
        estado.put("topicos", resumenTopicos);
        estado.put("eventosRecientes", new ArrayList<>(eventosRecientes.subList(0, Math.min(18, eventosRecientes.size()))));
        return estado;
    }
}
