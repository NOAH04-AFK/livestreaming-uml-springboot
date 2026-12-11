package ec.edu.udla.livestreaming.infrastructure.cloud;

import ec.edu.udla.livestreaming.infrastructure.kafka.ISuscriptorEventos;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;

/**
 * Clase UML: «clustered storage» DataLakeCluster implements ISuscriptorEventos
 * Almacena y procesa información multi-estructurada en tiempo real (video, audio, texto enriquecido, telemetría).
 */
@Component
public class DataLakeCluster implements ISuscriptorEventos {

    private final String nombreCluster = "cloud-datalake-multiestructurado";
    private final int nodosCluster = 6;
    private final List<Map<String, Object>> registrosMultiEstructurados = new CopyOnWriteArrayList<>();
    private double almacenamientoUsadoMB = 128.4;
    private final Map<String, AtomicInteger> conteoPorTipo = new ConcurrentHashMap<>();

    public DataLakeCluster() {
        conteoPorTipo.put("VIDEO_AUDIO_BINARY", new AtomicInteger(0));
        conteoPorTipo.put("RICHTEXT_CHAT_JSON", new AtomicInteger(0));
        conteoPorTipo.put("ADS_TELEMETRY_PARQUET", new AtomicInteger(0));
        conteoPorTipo.put("LIFECYCLE_METADATA", new AtomicInteger(0));
    }

    @Override
    @SuppressWarnings("unchecked")
    public void onEventoRecibido(String topico, Map<String, Object> evento) {
        Object rawPayload = evento.get("payload");
        Map<String, Object> data = rawPayload instanceof Map<?, ?> m
                ? (Map<String, Object>) m
                : Map.of();

        switch (topico) {
            case "stream.av" -> ingestarDatoMultiEstructurado("VIDEO_AUDIO_BINARY", "TS/H264+AAC", data);
            case "stream.chat" -> ingestarDatoMultiEstructurado("RICHTEXT_CHAT_JSON", "JSON-LD/UTF8", data);
            case "stream.ads" -> ingestarDatoMultiEstructurado("ADS_TELEMETRY_PARQUET", "Apache Parquet", data);
            default -> ingestarDatoMultiEstructurado("LIFECYCLE_METADATA", "Avro Schema", data);
        }
    }

    public synchronized String ingestarDatoMultiEstructurado(String tipo, String fmt, Map<String, Object> d) {
        String idRegistro = "dlk_" + UUID.randomUUID().toString().substring(0, 8);
        String nodoAsignado = "datalake-node-0" + ((registrosMultiEstructurados.size() % nodosCluster) + 1);

        double pesoMB;
        if ("VIDEO_AUDIO_BINARY".equals(tipo)) {
            int bytes = d.get("bytes") instanceof Number n ? n.intValue() : 524288;
            pesoMB = bytes / (1024.0 * 1024.0);
        } else if ("RICHTEXT_CHAT_JSON".equals(tipo)) {
            pesoMB = 0.02;
        } else {
            pesoMB = 0.05;
        }

        this.almacenamientoUsadoMB = Math.round((this.almacenamientoUsadoMB + pesoMB) * 1000.0) / 1000.0;
        conteoPorTipo.computeIfAbsent(tipo, k -> new AtomicInteger(0)).incrementAndGet();

        Map<String, Object> registro = new LinkedHashMap<>();
        registro.put("idRegistro", idRegistro);
        registro.put("nodoCluster", nodoAsignado);
        registro.put("tipoMultiEstructurado", tipo);
        registro.put("formatoAlmacenamiento", fmt);
        registro.put("idStream", d.get("idStream"));
        registro.put("pesoMB", Math.round(pesoMB * 1000.0) / 1000.0);
        registro.put("timestamp", Instant.now().toString());

        registrosMultiEstructurados.add(registro);
        while (registrosMultiEstructurados.size() > 300) {
            registrosMultiEstructurados.remove(0);
        }
        return idRegistro;
    }

    public synchronized Map<String, Object> consolidarFlujoParaVOD(String idStream) {
        int fragmentosAV = 0;
        int mensajesRich = 0;
        double volumenMB = 0.0;

        for (Map<String, Object> r : registrosMultiEstructurados) {
            if (idStream != null && idStream.equals(r.get("idStream"))) {
                String tipo = String.valueOf(r.get("tipoMultiEstructurado"));
                if ("VIDEO_AUDIO_BINARY".equals(tipo)) fragmentosAV++;
                if ("RICHTEXT_CHAT_JSON".equals(tipo)) mensajesRich++;
                if (r.get("pesoMB") instanceof Number n) volumenMB += n.doubleValue();
            }
        }

        Map<String, Object> consolidado = new LinkedHashMap<>();
        consolidado.put("idStream", idStream);
        consolidado.put("clusterOrigen", nombreCluster);
        consolidado.put("urlCloudStorage", "s3://" + nombreCluster + "/vods/" + idStream);
        consolidado.put("totalFragmentosAV", fragmentosAV);
        consolidado.put("totalMensajesRichText", mensajesRich);
        consolidado.put("volumenMB", Math.round(Math.max(volumenMB, 18.4) * 100.0) / 100.0);
        consolidado.put("consolidadoEn", Instant.now().toString());
        return consolidado;
    }

    public synchronized Map<String, Object> obtenerEstadoDataLake() {
        Map<String, Integer> conteos = new LinkedHashMap<>();
        int total = 0;
        for (Map.Entry<String, AtomicInteger> e : conteoPorTipo.entrySet()) {
            int val = e.getValue().get();
            conteos.put(e.getKey(), val);
            total += val;
        }

        List<Map<String, Object>> ultimos = new ArrayList<>(
                registrosMultiEstructurados.subList(Math.max(0, registrosMultiEstructurados.size() - 8),
                        registrosMultiEstructurados.size())
        );
        Collections.reverse(ultimos);

        Map<String, Object> estado = new LinkedHashMap<>();
        estado.put("nombreCluster", nombreCluster);
        estado.put("nodosCluster", nodosCluster);
        estado.put("almacenamientoUsadoMB", Math.round(almacenamientoUsadoMB * 100.0) / 100.0);
        estado.put("totalRegistros", total);
        estado.put("conteoPorTipo", conteos);
        estado.put("ultimosRegistros", ultimos);
        return estado;
    }
}
