package ec.edu.udla.livestreaming.controller;

import ec.edu.udla.livestreaming.model.domain.Canal;
import ec.edu.udla.livestreaming.model.domain.CreadorContenido;
import ec.edu.udla.livestreaming.model.domain.Espectador;
import ec.edu.udla.livestreaming.model.domain.Suscripcion;
import ec.edu.udla.livestreaming.model.domain.TransmisionEnVivo;
import ec.edu.udla.livestreaming.model.domain.Usuario;
import ec.edu.udla.livestreaming.model.domain.VideoOnDemand;
import ec.edu.udla.livestreaming.service.ServicioLiveStreaming;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

/**
 * Controlador REST + Server-Sent Events (SSE) en Spring Boot
 * Conecta la interfaz multiplataforma (ClienteWeb & ClienteAppMovil) con ServicioLiveStreaming.
 */
@RestController
public class LiveStreamingRestController {

    private final ServicioLiveStreaming servicio;
    private final List<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public LiveStreamingRestController(ServicioLiveStreaming servicio) {
        this.servicio = servicio;

        // Suscribir el bus SSE de Spring Boot directamente a los tópicos Publish-Subscribe de Apache Kafka
        for (String topico : List.of("stream.av", "stream.chat", "stream.ads", "stream.lifecycle")) {
            this.servicio.getKafkaBroker().suscribir(topico, (nombreTopico, sobreEvento) -> {
                Map<String, Object> msg = new LinkedHashMap<>();
                msg.put("topico", nombreTopico);
                msg.put("evento", sobreEvento);
                emitirSSE("kafka_event", msg);
            });
        }
    }

    private void emitirSSE(String nombreEvento, Object data) {
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event().name(nombreEvento).data(data));
            } catch (Exception ex) {
                emitters.remove(emitter);
            }
        }
    }

    @GetMapping(path = "/api/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter suscribirEventosSSE() {
        SseEmitter emitter = new SseEmitter(0L);
        emitters.add(emitter);
        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onError(e -> emitters.remove(emitter));
        try {
            emitter.send(SseEmitter.event().name("connected").data(Map.of("ok", true, "engine", "Spring Boot SSE")));
        } catch (IOException ignored) {
            emitters.remove(emitter);
        }
        return emitter;
    }

    @GetMapping("/api/state")
    public Map<String, Object> obtenerEstado(@RequestParam(defaultValue = "usr_viewer_free") String userId) {
        return servicio.obtenerSnapshotCompleto(userId);
    }

    @PostMapping("/api/channels")
    public ResponseEntity<Map<String, Object>> crearCanal(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        Usuario u = servicio.getUsuarios().get("usr_streamer_01");
        CreadorContenido creador = (u instanceof CreadorContenido c)
                ? c
                : new CreadorContenido("usr_streamer_01", "AlexCloudDev", "alex@stream.io", "Streamer", true);

        String nombre = String.valueOf(body.getOrDefault("nombre", "Nuevo Canal Spring Live"));
        String categoria = String.valueOf(body.getOrDefault("categoria", "Tecnologia"));
        Canal canal = servicio.crearCanal(creador, nombre, categoria);

        emitirSSE("state_sync", Map.of("idCanal", canal.getIdCanal()));
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("canal", canal.serializar());
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @PostMapping("/api/subscribe")
    public ResponseEntity<Map<String, Object>> suscribir(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idCanal = String.valueOf(body.getOrDefault("idCanal", ""));
        String plan = String.valueOf(body.getOrDefault("plan", "PREMIUM"));

        Canal canal = servicio.getCanales().get(idCanal);
        if (canal == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "Canal no encontrado"));
        }

        Usuario u = servicio.getUsuarios().get(userId);
        Espectador espectador;
        if (u instanceof Espectador esp) {
            espectador = esp;
        } else {
            espectador = new Espectador(userId, "Usuario_Spring", "demo@udla.edu.ec");
            servicio.registrarUsuario(espectador);
        }

        Suscripcion sub = espectador.suscribirse(canal, plan);
        servicio.getKafkaBroker().publicar("stream.lifecycle", canal.getIdCanal(), Map.of(
                "accion", "SUSCRIPCION_" + sub.getNivelPlan(),
                "idStream", canal.getIdCanal(),
                "usuario", espectador.getNombreUsuario()
        ));

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("suscripcion", sub);
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return ResponseEntity.ok(res);
    }

    @PostMapping("/api/streams/start")
    public ResponseEntity<Map<String, Object>> iniciarStream(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idCanal = String.valueOf(body.getOrDefault("idCanal", ""));
        String titulo = String.valueOf(body.getOrDefault("titulo", "Directo Spring Boot Cloud"));
        String calidad = String.valueOf(body.getOrDefault("calidad", "1080p60"));

        TransmisionEnVivo stream = servicio.iniciarTransmision(idCanal, titulo, calidad);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("stream", servicio.serializarStream(stream));
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @PostMapping("/api/streams/join")
    public Map<String, Object> unirEspectador(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idStream = String.valueOf(body.getOrDefault("idStream", ""));
        String fmt = String.valueOf(body.getOrDefault("formatoAnuncio", "PRE_ROLL"));

        Usuario espectador = servicio.getUsuarios().getOrDefault(
                userId, servicio.getUsuarios().get("usr_viewer_free"));
        Map<String, Object> resultado = servicio.unirEspectador(idStream, espectador, fmt);

        Map<String, Object> res = new LinkedHashMap<>(resultado);
        res.put("ok", true);
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return res;
    }

    @PostMapping("/api/streams/chunk")
    public Map<String, Object> transmitirChunk(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idStream = String.valueOf(body.getOrDefault("idStream", ""));
        String tipo = String.valueOf(body.getOrDefault("tipo", "VIDEO_AUDIO"));
        int bytes = body.get("bytes") instanceof Number n ? n.intValue() : 655360;
        String codec = String.valueOf(body.getOrDefault("codec", "H264/AAC"));

        Map<String, Object> chunk = servicio.transmitirPulsoAV(idStream, tipo, bytes, codec);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("chunk", chunk);
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return res;
    }

    @PostMapping("/api/streams/chat")
    public ResponseEntity<Map<String, Object>> publicarChat(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idStream = String.valueOf(body.getOrDefault("idStream", ""));
        String texto = String.valueOf(body.getOrDefault("texto", ""));

        Usuario autor = servicio.getUsuarios().get(userId);
        if (autor == null) {
            autor = new Espectador(userId, "Invitado", "guest@stream.io");
            servicio.registrarUsuario(autor);
        }

        Map<String, Object> msg = servicio.publicarMensajeChat(idStream, autor, texto);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("mensaje", msg);
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @PostMapping("/api/tools")
    public Map<String, Object> usarHerramienta(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idStream = String.valueOf(body.getOrDefault("idStream", ""));
        String accion = String.valueOf(body.getOrDefault("accion", "CAMBIAR_ESCENA"));

        CreadorContenido creador = (CreadorContenido) servicio.getUsuarios().get("usr_streamer_01");
        TransmisionEnVivo stream = servicio.getTransmisionesActivas().get(idStream);

        Map<String, Object> params = new LinkedHashMap<>();
        params.put("escena", body.get("escena"));
        params.put("tipo", body.get("tipoOverlay"));
        params.put("texto", body.get("textoOverlay"));
        params.put("stream", stream);
        params.put("duracionSeg", body.getOrDefault("duracionSeg", 30));

        Map<String, Object> resultado = creador.usarHerramienta(servicio.getHerramientaCreacion(), accion, params);
        servicio.getKafkaBroker().publicar("stream.lifecycle", idStream.isBlank() ? "studio" : idStream, Map.of(
                "accion", "STUDIO_" + accion,
                "idStream", idStream.isBlank() ? "studio" : idStream
        ));

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("resultado", resultado);
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return res;
    }

    @PostMapping("/api/kubernetes/load")
    public Map<String, Object> simularCargaK8s(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idStream = String.valueOf(body.getOrDefault("idStream", ""));
        int delta = body.get("delta") instanceof Number n ? n.intValue() : 250;

        Map<String, Object> estadoK8s = servicio.simularVariacionAudiencia(idStream, delta);
        servicio.getKafkaBroker().publicar("stream.lifecycle", idStream, Map.of(
                "accion", "K8S_HPA_REPLICAS_" + estadoK8s.get("replicasActivas"),
                "idStream", idStream
        ));

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("kubernetes", estadoK8s);
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return res;
    }

    @PostMapping("/api/streams/end")
    public Map<String, Object> finalizarStream(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idStream = String.valueOf(body.getOrDefault("idStream", ""));

        VideoOnDemand vod = servicio.finalizarTransmision(idStream);
        Map<String, Object> res = new LinkedHashMap<>();
        res.put("ok", true);
        res.put("vod", vod);
        res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
        return res;
    }

    @PostMapping("/api/vods/play")
    public ResponseEntity<Map<String, Object>> reproducirVod(@RequestBody Map<String, Object> body) {
        String userId = String.valueOf(body.getOrDefault("userId", "usr_viewer_free"));
        String idVod = String.valueOf(body.getOrDefault("idVod", ""));

        for (Canal canal : servicio.getCanales().values()) {
            for (VideoOnDemand vod : canal.listarVODs()) {
                if (vod.getIdVod().equals(idVod)) {
                    Map<String, Object> info = vod.reproducirVOD();
                    Map<String, Object> res = new LinkedHashMap<>();
                    res.put("ok", true);
                    res.put("playback", info);
                    res.put("snapshot", servicio.obtenerSnapshotCompleto(userId));
                    return ResponseEntity.ok(res);
                }
            }
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "VOD no encontrado"));
    }

    @GetMapping("/diagramas-pdf")
    public ResponseEntity<Resource> descargarPdfDiagramas() {
        Path pdfPath = Path.of("Documento_Modelado_UML_LiveStreaming.pdf").toAbsolutePath();
        if (!Files.exists(pdfPath)) {
            return ResponseEntity.notFound().build();
        }
        Resource resource = new FileSystemResource(pdfPath);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_PDF_VALUE)
                .body(resource);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> manejarError(Exception ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage() != null ? ex.getMessage() : "Error"));
    }
}
