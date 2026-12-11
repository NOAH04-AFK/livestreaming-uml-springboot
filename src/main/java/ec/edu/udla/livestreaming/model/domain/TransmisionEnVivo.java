package ec.edu.udla.livestreaming.model.domain;

import ec.edu.udla.livestreaming.infrastructure.cloud.DataLakeCluster;
import ec.edu.udla.livestreaming.infrastructure.kafka.KafkaBroker;
import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Clase UML: TransmisionEnVivo (flujos A/V en tiempo real, chat en vivo y consolidación a VOD)
 */
public class TransmisionEnVivo {

    private final String idStream;
    private final String idCanal;
    private final String titulo;
    private final String calidad;
    private String estado;
    private final int bitrateKbps;
    private int espectadoresConcurrentes;
    private int fragmentosMedia;
    private long bytesTransmitidos;
    private final List<Map<String, Object>> mensajesChat = new CopyOnWriteArrayList<>();
    private final long inicioTimestamp;
    private Long finTimestamp;

    public TransmisionEnVivo(String idCanal, String titulo, String calidad, int bitrateKbps) {
        this.idStream = "str_" + UUID.randomUUID().toString().substring(0, 8);
        this.idCanal = idCanal;
        this.titulo = titulo;
        this.calidad = calidad;
        this.estado = "EN_VIVO";
        this.bitrateKbps = bitrateKbps;
        this.espectadoresConcurrentes = 1;
        this.fragmentosMedia = 0;
        this.bytesTransmitidos = 0L;
        this.inicioTimestamp = System.currentTimeMillis();
    }

    public Map<String, Object> transmitirChunkAV(String tipo, int bytes, String codec, KafkaBroker kafkaBroker) {
        if (!"EN_VIVO".equals(this.estado)) {
            throw new IllegalStateException("No se pueden transmitir fragmentos A/V en una transmisión finalizada.");
        }
        this.fragmentosMedia += 1;
        this.bytesTransmitidos += bytes;

        Map<String, Object> chunkPayload = new LinkedHashMap<>();
        chunkPayload.put("idStream", idStream);
        chunkPayload.put("idCanal", idCanal);
        chunkPayload.put("secuencia", fragmentosMedia);
        chunkPayload.put("tipoMultiEstructurado", tipo);
        chunkPayload.put("bytes", bytes);
        chunkPayload.put("codec", codec);
        chunkPayload.put("bitrateKbps", bitrateKbps);
        chunkPayload.put("calidad", calidad);
        chunkPayload.put("timestamp", Instant.now().toString());

        if (kafkaBroker != null) {
            kafkaBroker.publicar("stream.av", idStream, chunkPayload);
        }
        return chunkPayload;
    }

    public void agregarMensajeChat(Map<String, Object> mensaje) {
        mensajesChat.add(mensaje);
        while (mensajesChat.size() > 150) {
            mensajesChat.remove(0);
        }
    }

    public VideoOnDemand generarVOD(DataLakeCluster dataLake) {
        this.estado = "FINALIZADO";
        this.finTimestamp = System.currentTimeMillis();

        Map<String, Object> consolidado = dataLake.consolidarFlujoParaVOD(this.idStream);
        int duracionRealSeg = Math.max(45,
                (int) ((finTimestamp - inicioTimestamp) / 1000L) + fragmentosMedia * 4);
        double volLake = consolidado.get("volumenMB") instanceof Number n ? n.doubleValue() : 18.4;
        double tamanoCalculadoMB = Math.max(12.5, (bytesTransmitidos / (1024.0 * 1024.0)) + volLake);

        int chunks = consolidado.get("totalFragmentosAV") instanceof Number n ? n.intValue() : fragmentosMedia;
        int msgs = consolidado.get("totalMensajesRichText") instanceof Number n ? n.intValue() : mensajesChat.size();
        String urlStorage = String.valueOf(consolidado.get("urlCloudStorage"));

        return new VideoOnDemand(
                idStream,
                idCanal,
                "VOD: " + titulo,
                duracionRealSeg,
                urlStorage,
                tamanoCalculadoMB,
                chunks,
                msgs
        );
    }

    public String getIdStream() { return idStream; }
    public String getIdCanal() { return idCanal; }
    public String getTitulo() { return titulo; }
    public String getCalidad() { return calidad; }
    public String getEstado() { return estado; }
    public int getBitrateKbps() { return bitrateKbps; }
    public int getEspectadoresConcurrentes() { return espectadoresConcurrentes; }
    public void setEspectadoresConcurrentes(int espectadoresConcurrentes) {
        this.espectadoresConcurrentes = Math.max(1, espectadoresConcurrentes);
    }
    public int getFragmentosMedia() { return fragmentosMedia; }
    public long getBytesTransmitidos() { return bytesTransmitidos; }
    public List<Map<String, Object>> getMensajesChat() { return new ArrayList<>(mensajesChat); }
}
