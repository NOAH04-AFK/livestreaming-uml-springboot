package ec.edu.udla.livestreaming.service;

import ec.edu.udla.livestreaming.infrastructure.ads.AnuncioPublicitario;
import ec.edu.udla.livestreaming.infrastructure.ads.GoogleAdsAdapter;
import ec.edu.udla.livestreaming.infrastructure.cloud.DataLakeCluster;
import ec.edu.udla.livestreaming.infrastructure.cloud.KubernetesAutoScaler;
import ec.edu.udla.livestreaming.infrastructure.kafka.KafkaBroker;
import ec.edu.udla.livestreaming.model.client.ClienteAppMovil;
import ec.edu.udla.livestreaming.model.client.ClienteWeb;
import ec.edu.udla.livestreaming.model.domain.Canal;
import ec.edu.udla.livestreaming.model.domain.CreadorContenido;
import ec.edu.udla.livestreaming.model.domain.Espectador;
import ec.edu.udla.livestreaming.model.domain.HerramientaCreacionContenido;
import ec.edu.udla.livestreaming.model.domain.MensajeChat;
import ec.edu.udla.livestreaming.model.domain.Suscripcion;
import ec.edu.udla.livestreaming.model.domain.TransmisionEnVivo;
import ec.edu.udla.livestreaming.model.domain.Usuario;
import ec.edu.udla.livestreaming.model.domain.VideoOnDemand;
import jakarta.annotation.PostConstruct;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Service;

/**
 * Servicio / Controlador de Dominio UML: «controller» ServicioLiveStreaming (@Service Spring Boot)
 * Orquesta Usuarios, Canales, Transmisiones, Herramientas, Google Ads, Apache Kafka, Data Lake y Kubernetes HPA.
 */
@Service
public class ServicioLiveStreaming {

    private final Map<String, Canal> canales = new ConcurrentHashMap<>();
    private final Map<String, TransmisionEnVivo> transmisionesActivas = new ConcurrentHashMap<>();
    private final Map<String, Usuario> usuarios = new ConcurrentHashMap<>();
    private final HerramientaCreacionContenido herramientaCreacion = new HerramientaCreacionContenido();

    private final KafkaBroker kafkaBroker;
    private final DataLakeCluster dataLake;
    private final KubernetesAutoScaler kubernetesHPA;
    private final GoogleAdsAdapter proveedorPublicidad;

    private final ClienteWeb clienteWebDemo = new ClienteWeb("ses_web_01", "Chrome 131 / Spring WebRTC", true);
    private final ClienteAppMovil clienteMovilDemo = new ClienteAppMovil("ses_mov_01", "iOS 18 / Android 15 Nativo", true);

    public ServicioLiveStreaming(KafkaBroker kafkaBroker,
                                 DataLakeCluster dataLake,
                                 KubernetesAutoScaler kubernetesHPA,
                                 GoogleAdsAdapter proveedorPublicidad) {
        this.kafkaBroker = kafkaBroker;
        this.dataLake = dataLake;
        this.kubernetesHPA = kubernetesHPA;
        this.proveedorPublicidad = proveedorPublicidad;

        // Registrar suscriptores en Apache Kafka bajo el patrón Publish-Subscribe
        this.kafkaBroker.suscribir("stream.av", this.dataLake);
        this.kafkaBroker.suscribir("stream.chat", this.dataLake);
        this.kafkaBroker.suscribir("stream.ads", this.dataLake);
        this.kafkaBroker.suscribir("stream.lifecycle", this.dataLake);
        this.kafkaBroker.suscribir("stream.lifecycle", this.kubernetesHPA);
    }

    @PostConstruct
    public void inicializarDatosSemillaDemo() {
        if (!canales.isEmpty()) return;

        CreadorContenido creador = new CreadorContenido(
                "usr_streamer_01", "AlexCloudDev", "alex@nextgenstream.io",
                "Arquitecturas Java Spring Boot, Apache Kafka & Gaming 60fps", true
        );
        Espectador espectadorFree = new Espectador("usr_viewer_free", "Mateo_Viewer", "mateo@udla.edu.ec");
        Espectador espectadorVip = new Espectador("usr_viewer_vip", "Sofia_ProSub", "sofia@udla.edu.ec");

        registrarUsuario(creador);
        registrarUsuario(espectadorFree);
        registrarUsuario(espectadorVip);

        clienteWebDemo.conectar(espectadorFree);
        clienteMovilDemo.conectar(espectadorVip);

        Canal canalTech = crearCanal(creador, "NextGen Spring Boot & Cloud TV", "Tecnologia");
        Canal canalGaming = crearCanal(creador, "Arena Esports Latam", "Gaming");

        espectadorVip.suscribirse(canalTech, "PREMIUM");

        TransmisionEnVivo stream = creador.iniciarDirecto(
                canalTech,
                "Arquitectura Live Streaming en Java Spring Boot con Kafka, Data Lake & Kubernetes",
                this,
                "1080p60"
        );

        stream.transmitirChunkAV("VIDEO_AUDIO", 786432, "H264/AAC", kafkaBroker);
        stream.transmitirChunkAV("VIDEO_AUDIO", 812000, "H264/AAC", kafkaBroker);
        unirEspectador(stream.getIdStream(), espectadorFree, "PRE_ROLL");
        unirEspectador(stream.getIdStream(), espectadorVip, "PRE_ROLL");

        publicarMensajeChat(stream.getIdStream(), creador,
                "¡Bienvenidos al **Directo Oficial en Java 17 + Spring Boot** desde `ClienteWeb` y `ClienteAppMovil`! :rocket:");
        publicarMensajeChat(stream.getIdStream(), espectadorVip,
                "Conectada desde *ClienteAppMovil* con suscripción **PREMIUM** sin anuncios 💜");
        publicarMensajeChat(stream.getIdStream(), espectadorFree,
                "Increíble ver `@Service` con `Apache Kafka` y `Kubernetes HPA` escalando en vivo :fire:");

        // Crear un VOD histórico de ejemplo en el segundo canal
        TransmisionEnVivo streamPrevio = iniciarTransmision(
                canalGaming.getIdCanal(), "Torneo Clasificatorio Valorant 1080p60", "1080p60");
        streamPrevio.transmitirChunkAV("VIDEO_AUDIO", 1048576 * 14, "H264/AAC", kafkaBroker);
        finalizarTransmision(streamPrevio.getIdStream());
    }

    public Usuario registrarUsuario(Usuario usuario) {
        usuario.autenticar();
        usuarios.put(usuario.getIdUsuario(), usuario);
        return usuario;
    }

    public Canal crearCanal(CreadorContenido creador, String nom, String cat) {
        if (!usuarios.containsKey(creador.getIdUsuario())) {
            registrarUsuario(creador);
        }
        Canal canal = new Canal(null, nom, cat != null ? cat : "Tecnologia", creador);
        canales.put(canal.getIdCanal(), canal);
        return canal;
    }

    public TransmisionEnVivo iniciarTransmision(String idCanal, String tit, String cal) {
        Canal canal = canales.get(idCanal);
        if (canal == null) {
            throw new IllegalArgumentException("No existe el canal con ID " + idCanal);
        }

        String calidad = cal != null ? cal : "1080p60";
        int bitrate = calidad.contains("1080") ? 6500 : 4000;
        TransmisionEnVivo stream = new TransmisionEnVivo(idCanal, tit, calidad, bitrate);
        stream.setEspectadoresConcurrentes(48);
        transmisionesActivas.put(stream.getIdStream(), stream);

        Map<String, Object> ev = new LinkedHashMap<>();
        ev.put("accion", "STREAM_STARTED");
        ev.put("idStream", stream.getIdStream());
        ev.put("idCanal", idCanal);
        ev.put("nombreCanal", canal.getNombre());
        ev.put("titulo", tit);
        ev.put("calidad", calidad);
        ev.put("streamsActivos", transmisionesActivas.size());
        kafkaBroker.publicar("stream.lifecycle", stream.getIdStream(), ev);

        stream.transmitirChunkAV("VIDEO_AUDIO", 655360, "H264/AAC", kafkaBroker);
        recalcularCargaKubernetes();
        return stream;
    }

    public Map<String, Object> unirEspectador(String idStream, Usuario usuario, String formatoAnuncio) {
        TransmisionEnVivo stream = transmisionesActivas.get(idStream);
        if (stream == null) {
            throw new IllegalArgumentException("La transmisión " + idStream + " no está activa.");
        }
        Canal canal = canales.get(stream.getIdCanal());
        if (!usuarios.containsKey(usuario.getIdUsuario())) {
            registrarUsuario(usuario);
        }

        stream.setEspectadoresConcurrentes(stream.getEspectadoresConcurrentes() + 1);
        recalcularCargaKubernetes();

        boolean libreDeAds = false;
        String planActivo = "FREE";
        if (usuario instanceof Espectador esp && canal != null) {
            libreDeAds = esp.tieneSuscripcionActiva(canal.getIdCanal());
            Suscripcion sub = esp.obtenerSuscripcionCanal(canal.getIdCanal());
            if (sub != null) planActivo = sub.getNivelPlan();
        } else if (usuario instanceof CreadorContenido) {
            libreDeAds = true;
            planActivo = "STREAMER";
        }

        Map<String, Object> res = new LinkedHashMap<>();
        if (libreDeAds) {
            res.put("acceso", "DIRECTO_SIN_ANUNCIOS");
            res.put("planActivo", planActivo);
            res.put("anuncio", null);
            res.put("stream", serializarStream(stream));
            return res;
        }

        String categoria = canal != null ? canal.getCategoria() : "General";
        AnuncioPublicitario anuncio = proveedorPublicidad.solicitarAnuncio(
                categoria, formatoAnuncio != null ? formatoAnuncio : "PRE_ROLL");
        proveedorPublicidad.registrarImpresion(anuncio.getIdAnuncio(), usuario.getIdUsuario());

        res.put("acceso", "MONETIZADO_CON_GOOGLE_ADS");
        res.put("planActivo", "FREE");
        res.put("anuncio", anuncio.obtenerCreativo());
        res.put("stream", serializarStream(stream));
        return res;
    }

    public Map<String, Object> publicarMensajeChat(String idStream, Usuario usuario, String txt) {
        TransmisionEnVivo stream = transmisionesActivas.get(idStream);
        if (stream == null) {
            throw new IllegalArgumentException("Transmisión " + idStream + " no encontrada o finalizada.");
        }

        List<String> badges = new ArrayList<>();
        if ("CREADOR".equals(usuario.getRol())) {
            badges.add("STREAMER");
        } else if (usuario instanceof Espectador esp) {
            Suscripcion sub = esp.obtenerSuscripcionCanal(stream.getIdCanal());
            if (sub != null && sub.isActiva()) {
                badges.addAll(sub.getBadges());
            } else {
                badges.add("FREE");
            }
        }

        MensajeChat mensaje = new MensajeChat(usuario.getNombreUsuario(), txt, badges);
        Map<String, Object> mensajeRico = mensaje.formatearRichText();
        stream.agregarMensajeChat(mensajeRico);

        Map<String, Object> kafkaPayload = new LinkedHashMap<>(mensajeRico);
        kafkaPayload.put("idStream", idStream);
        kafkaBroker.publicar("stream.chat", idStream, kafkaPayload);

        return mensajeRico;
    }

    public Map<String, Object> transmitirPulsoAV(String idStream, String tipo, int bytes, String codec) {
        TransmisionEnVivo stream = transmisionesActivas.get(idStream);
        if (stream == null) {
            throw new IllegalArgumentException("Transmisión " + idStream + " no activa.");
        }
        return stream.transmitirChunkAV(
                tipo != null ? tipo : "VIDEO_AUDIO",
                bytes > 0 ? bytes : 589824,
                codec != null ? codec : "H264/AAC",
                kafkaBroker
        );
    }

    public Map<String, Object> simularVariacionAudiencia(String idStream, int deltaEspectadores) {
        TransmisionEnVivo stream = transmisionesActivas.get(idStream);
        if (stream == null) {
            throw new IllegalArgumentException("Transmisión " + idStream + " no activa.");
        }
        stream.setEspectadoresConcurrentes(Math.max(5, stream.getEspectadoresConcurrentes() + deltaEspectadores));
        return recalcularCargaKubernetes();
    }

    public VideoOnDemand finalizarTransmision(String idStream) {
        TransmisionEnVivo stream = transmisionesActivas.get(idStream);
        if (stream == null) {
            throw new IllegalArgumentException("Transmisión " + idStream + " no encontrada.");
        }
        Canal canal = canales.get(stream.getIdCanal());

        VideoOnDemand vod = stream.generarVOD(dataLake);
        if (canal != null) {
            canal.registrarVOD(vod);
        }
        transmisionesActivas.remove(idStream);

        Map<String, Object> ev = new LinkedHashMap<>();
        ev.put("accion", "VOD_READY_STREAM_ENDED");
        ev.put("idStream", idStream);
        ev.put("idVod", vod.getIdVod());
        ev.put("tituloVod", vod.getTitulo());
        ev.put("streamsActivos", transmisionesActivas.size());
        kafkaBroker.publicar("stream.lifecycle", idStream, ev);

        recalcularCargaKubernetes();
        return vod;
    }

    private Map<String, Object> recalcularCargaKubernetes() {
        int totalEspectadores = transmisionesActivas.values().stream()
                .mapToInt(TransmisionEnVivo::getEspectadoresConcurrentes)
                .sum();
        return kubernetesHPA.evaluarCargaYEscalar(totalEspectadores, transmisionesActivas.size());
    }

    public Map<String, Object> serializarStream(TransmisionEnVivo stream) {
        Canal canal = canales.get(stream.getIdCanal());
        List<Map<String, Object>> msgs = stream.getMensajesChat();
        List<Map<String, Object>> ultimosMsgs = msgs.subList(Math.max(0, msgs.size() - 40), msgs.size());

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("idStream", stream.getIdStream());
        map.put("idCanal", stream.getIdCanal());
        map.put("nombreCanal", canal != null ? canal.getNombre() : "Canal");
        map.put("categoria", canal != null ? canal.getCategoria() : "General");
        map.put("creadorNombre", (canal != null && canal.getCreador() != null)
                ? canal.getCreador().getNombreUsuario() : "Streamer");
        map.put("titulo", stream.getTitulo());
        map.put("calidad", stream.getCalidad());
        map.put("estado", stream.getEstado());
        map.put("bitrateKbps", stream.getBitrateKbps());
        map.put("espectadoresConcurrentes", stream.getEspectadoresConcurrentes());
        map.put("fragmentosMedia", stream.getFragmentosMedia());
        map.put("megabytesTransmitidos", Math.round((stream.getBytesTransmitidos() / (1024.0 * 1024.0)) * 100.0) / 100.0);
        map.put("mensajesChat", ultimosMsgs);
        return map;
    }

    public Map<String, Object> obtenerSnapshotCompleto(String idEspectadorActivo) {
        String targetUser = (idEspectadorActivo != null && !idEspectadorActivo.isBlank())
                ? idEspectadorActivo : "usr_viewer_free";
        Usuario u = usuarios.get(targetUser);

        List<Map<String, Object>> listaCanales = new ArrayList<>();
        for (Canal c : canales.values()) {
            Map<String, Object> serial = c.serializar();
            String planActual = "FREE";
            boolean libreAds = false;
            if (u instanceof Espectador esp) {
                Suscripcion sub = esp.obtenerSuscripcionCanal(c.getIdCanal());
                if (sub != null) {
                    planActual = sub.getNivelPlan();
                    libreAds = sub.validarBeneficios();
                }
            } else if (u instanceof CreadorContenido) {
                planActual = "STREAMER";
                libreAds = true;
            }
            serial.put("planUsuarioActual", planActual);
            serial.put("libreDeAnunciosUsuario", libreAds);
            listaCanales.add(serial);
        }

        List<Map<String, Object>> streams = new ArrayList<>();
        for (TransmisionEnVivo s : transmisionesActivas.values()) {
            streams.add(serializarStream(s));
        }

        Map<String, Object> clientesInfo = new LinkedHashMap<>();
        clientesInfo.put("web", clienteWebDemo.renderizarPlayerWeb());
        clientesInfo.put("movil", clienteMovilDemo.activarModoNativoMovil());

        Map<String, Object> toolsInfo = new LinkedHashMap<>();
        toolsInfo.put("escenaActiva", herramientaCreacion.getEscenaActiva());
        toolsInfo.put("overlaysActivos", herramientaCreacion.getOverlaysActivos());
        toolsInfo.put("clipsGenerados", herramientaCreacion.getClipsGenerados());

        Map<String, Object> snap = new LinkedHashMap<>();
        snap.put("motorBackend", "Java 17 + Spring Boot 3.2.5");
        snap.put("clientesMultiplataforma", clientesInfo);
        snap.put("canales", listaCanales);
        snap.put("transmisionesActivas", streams);
        snap.put("herramientaCreacion", toolsInfo);
        snap.put("publicidadGoogleAds", proveedorPublicidad.obtenerMetricasPublicidad());
        snap.put("kafka", kafkaBroker.obtenerEstadoKafka());
        snap.put("dataLake", dataLake.obtenerEstadoDataLake());
        snap.put("kubernetes", kubernetesHPA.obtenerEstadoKubernetes());
        return snap;
    }

    public Map<String, Canal> getCanales() { return canales; }
    public Map<String, TransmisionEnVivo> getTransmisionesActivas() { return transmisionesActivas; }
    public Map<String, Usuario> getUsuarios() { return usuarios; }
    public HerramientaCreacionContenido getHerramientaCreacion() { return herramientaCreacion; }
    public KafkaBroker getKafkaBroker() { return kafkaBroker; }
    public DataLakeCluster getDataLake() { return dataLake; }
    public KubernetesAutoScaler getKubernetesHPA() { return kubernetesHPA; }
    public GoogleAdsAdapter getProveedorPublicidad() { return proveedorPublicidad; }
}
