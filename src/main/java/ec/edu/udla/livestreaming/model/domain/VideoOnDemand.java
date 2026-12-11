package ec.edu.udla.livestreaming.model.domain;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Clase UML: VideoOnDemand (VOD consolidado desde el Clustered Data Lake)
 */
public class VideoOnDemand {

    private final String idVod;
    private final String idStreamOrigen;
    private final String idCanal;
    private final String titulo;
    private final int duracionSegundos;
    private final String urlCloudStorage;
    private final double tamanoMB;
    private final int chunksConsolidados;
    private final int mensajesArchivados;
    private int visualizaciones;
    private final String fechaPublicacion;

    public VideoOnDemand(String idStreamOrigen, String idCanal, String titulo,
                         int duracionSegundos, String urlCloudStorage, double tamanoMB,
                         int chunksConsolidados, int mensajesArchivados) {
        this.idVod = "vod_" + UUID.randomUUID().toString().substring(0, 8);
        this.idStreamOrigen = idStreamOrigen;
        this.idCanal = idCanal;
        this.titulo = titulo;
        this.duracionSegundos = duracionSegundos;
        this.urlCloudStorage = urlCloudStorage;
        this.tamanoMB = Math.round(tamanoMB * 100.0) / 100.0;
        this.chunksConsolidados = chunksConsolidados;
        this.mensajesArchivados = mensajesArchivados;
        this.visualizaciones = 1;
        this.fechaPublicacion = Instant.now().toString();
    }

    public Map<String, Object> reproducirVOD() {
        this.visualizaciones += 1;
        Map<String, Object> playback = new LinkedHashMap<>();
        playback.put("idVod", idVod);
        playback.put("titulo", titulo);
        playback.put("urlStreamHLS", urlCloudStorage + "/master.m3u8");
        playback.put("duracionSegundos", duracionSegundos);
        playback.put("tamanoMB", tamanoMB);
        playback.put("chunksConsolidados", chunksConsolidados);
        playback.put("mensajesArchivados", mensajesArchivados);
        playback.put("visualizaciones", visualizaciones);
        return playback;
    }

    public String getIdVod() { return idVod; }
    public String getIdStreamOrigen() { return idStreamOrigen; }
    public String getIdCanal() { return idCanal; }
    public String getTitulo() { return titulo; }
    public int getDuracionSegundos() { return duracionSegundos; }
    public String getUrlCloudStorage() { return urlCloudStorage; }
    public double getTamanoMB() { return tamanoMB; }
    public int getChunksConsolidados() { return chunksConsolidados; }
    public int getMensajesArchivados() { return mensajesArchivados; }
    public int getVisualizaciones() { return visualizaciones; }
    public String getFechaPublicacion() { return fechaPublicacion; }
}
