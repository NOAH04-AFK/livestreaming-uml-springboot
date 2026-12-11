package ec.edu.udla.livestreaming.model.domain;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Clase UML: HerramientaCreacionContenido (Escenas, Overlays en vivo y Clips instantáneos)
 */
public class HerramientaCreacionContenido {

    private String escenaActiva = "Estudio Principal 1080p60";
    private final List<String> overlaysActivos = new CopyOnWriteArrayList<>(
            List.of("Alerta de Suscriptores Activa", "HUD Bitrate & Spring Boot Cloud")
    );
    private final List<Map<String, Object>> clipsGenerados = new CopyOnWriteArrayList<>();

    public Map<String, Object> cambiarEscena(String nombreEscena) {
        this.escenaActiva = nombreEscena;
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("escenaActiva", escenaActiva);
        res.put("timestamp", Instant.now().toString());
        return res;
    }

    public Map<String, Object> aplicarOverlay(String tipoOverlay, String texto) {
        String etiqueta = "[" + tipoOverlay + "] " + texto;
        overlaysActivos.add(0, etiqueta);
        while (overlaysActivos.size() > 5) {
            overlaysActivos.remove(overlaysActivos.size() - 1);
        }
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("tipoOverlay", tipoOverlay);
        res.put("texto", texto);
        res.put("overlaysActivos", new ArrayList<>(overlaysActivos));
        return res;
    }

    public Map<String, Object> crearClipInstantaneo(TransmisionEnVivo stream, int seg) {
        Map<String, Object> clip = new LinkedHashMap<>();
        String idClip = "clip_" + UUID.randomUUID().toString().substring(0, 8);
        clip.put("idClip", idClip);
        clip.put("idStream", stream != null ? stream.getIdStream() : "stream_demo");
        clip.put("tituloClip", String.format("Clip Destacado — %s (%ds)",
                stream != null ? stream.getTitulo() : "Directo", seg));
        clip.put("duracionSeg", seg);
        clip.put("escenaCapturada", escenaActiva);
        clip.put("urlClip", "https://cdn.nextgen-stream.cloud/clips/" + System.currentTimeMillis() + ".mp4");
        clip.put("creadoEn", Instant.now().toString());
        clipsGenerados.add(0, clip);
        return clip;
    }

    public String getEscenaActiva() { return escenaActiva; }
    public List<String> getOverlaysActivos() { return new ArrayList<>(overlaysActivos); }
    public List<Map<String, Object>> getClipsGenerados() { return new ArrayList<>(clipsGenerados); }
}
