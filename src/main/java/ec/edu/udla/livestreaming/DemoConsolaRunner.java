package ec.edu.udla.livestreaming;

import ec.edu.udla.livestreaming.infrastructure.ads.GoogleAdsAdapter;
import ec.edu.udla.livestreaming.infrastructure.cloud.DataLakeCluster;
import ec.edu.udla.livestreaming.infrastructure.cloud.KubernetesAutoScaler;
import ec.edu.udla.livestreaming.infrastructure.kafka.KafkaBroker;
import ec.edu.udla.livestreaming.model.client.ClienteAppMovil;
import ec.edu.udla.livestreaming.model.client.ClienteWeb;
import ec.edu.udla.livestreaming.model.domain.Canal;
import ec.edu.udla.livestreaming.model.domain.CreadorContenido;
import ec.edu.udla.livestreaming.model.domain.Espectador;
import ec.edu.udla.livestreaming.model.domain.Suscripcion;
import ec.edu.udla.livestreaming.model.domain.TransmisionEnVivo;
import ec.edu.udla.livestreaming.model.domain.VideoOnDemand;
import ec.edu.udla.livestreaming.service.ServicioLiveStreaming;
import java.util.Map;

/**
 * Ejecutor por Consola en Java puro de los 25 pasos del Diagrama de Secuencia UML.
 */
public class DemoConsolaRunner {

    private static void paso(int num, String actor, String detalle) {
        System.out.printf("[Paso %02d] %-28s -> %s%n", num, actor, detalle);
    }

    public static void ejecutarFlujoSecuenciaUML() {
        System.out.println("\n================================================================================");
        System.out.println("  DEMO FUNCIONAL JAVA + SPRING BOOT — TRAZABILIDAD DIAGRAMA DE SECUENCIA UML");
        System.out.println("================================================================================");

        KafkaBroker kafka = new KafkaBroker();
        DataLakeCluster dataLake = new DataLakeCluster();
        KubernetesAutoScaler k8s = new KubernetesAutoScaler();
        GoogleAdsAdapter googleAds = new GoogleAdsAdapter(kafka);
        ServicioLiveStreaming servicio = new ServicioLiveStreaming(kafka, dataLake, k8s, googleAds);

        CreadorContenido creador = new CreadorContenido("usr_01", "Carlos_Streamer", "carlos@stream.cloud", "Streamer Java Cloud", true);
        Espectador espectadorFree = new Espectador("usr_02", "Ana_WebFree", "ana@mail.com");
        Espectador espectadorPremium = new Espectador("usr_03", "Diego_MovilVIP", "diego@mail.com");

        ClienteWeb clienteWeb = new ClienteWeb("ses_web_101", "Chrome 131 WebRTC", true);
        ClienteAppMovil clienteMovil = new ClienteAppMovil("ses_mov_202", "Android 15 / iOS 18 Nativo", true);

        clienteWeb.conectar(espectadorFree);
        clienteMovil.conectar(espectadorPremium);
        paso(1, "Clientes Multiplataforma", clienteWeb.renderizarPlayerWeb() + " | " + clienteMovil.activarModoNativoMovil());

        Canal canal = servicio.crearCanal(creador, "UDLA Spring Boot Cloud TV", "Tecnologia");
        Suscripcion subVip = espectadorPremium.suscribirse(canal, "PREMIUM");
        paso(2, "Canal & Suscripcion", "Canal \"" + canal.getNombre() + "\" creado • Suscripción " + subVip.getNivelPlan() + " activa");

        TransmisionEnVivo stream = creador.iniciarDirecto(canal, "Arquitectura Live Streaming en Java Spring Boot", servicio, "1080p60");
        paso(3, "TransmisionEnVivo + Kafka", "Stream EN_VIVO (" + stream.getIdStream() + ") a " + stream.getBitrateKbps() + " kbps");

        Map<String, Object> ingresoFree = clienteWeb.reproducirStream(stream.getIdStream(), servicio);
        Map<String, Object> ingresoPremium = clienteMovil.reproducirStream(stream.getIdStream(), servicio);
        paso(4, "GoogleAdsAdapter [ALT Free]", "Acceso=" + ingresoFree.get("acceso") + " -> Anuncio Google Ads servido");
        paso(5, "Suscripcion [ALT Premium]", "Acceso=" + ingresoPremium.get("acceso") + " -> Beneficio libre de anuncios");

        for (int i = 0; i < 4; i++) {
            servicio.transmitirPulsoAV(stream.getIdStream(), "VIDEO_AUDIO", 720896, "H264/AAC");
        }
        Map<String, Object> msg1 = clienteWeb.enviarChat(stream.getIdStream(), "¡Viendo en **1080p60** sobre `Spring Boot`! :fire:", servicio);
        clienteMovil.enviarChat(stream.getIdStream(), "Conectado desde *ClienteAppMovil* sin anuncios :rocket:", servicio);
        paso(6, "MensajeChat -> Kafka -> Lake", "Chat RichText procesado (" + msg1.get("idMensaje") + ")");

        int podsAntes = k8s.getPodsActivos().size();
        Map<String, Object> estadoK8s = servicio.simularVariacionAudiencia(stream.getIdStream(), 520);
        paso(7, "KubernetesAutoScaler (HPA)", "Pico de espectadores -> Escalado de " + podsAntes + " a " + estadoK8s.get("replicasActivas") + " Pods");

        Map<String, Object> clip = creador.usarHerramienta(servicio.getHerramientaCreacion(), "CREAR_CLIP_Y_OVERLAY", Map.of(
                "stream", stream,
                "duracionSeg", 30,
                "overlayTexto", "Auto-Escalado Kubernetes HPA Verificado"
        ));
        paso(8, "HerramientaCreacionContenido", "Clip generado: " + clip.get("tituloClip"));

        VideoOnDemand vod = servicio.finalizarTransmision(stream.getIdStream());
        Map<String, Object> play = vod.reproducirVOD();
        paso(9, "DataLake -> VideoOnDemand", "VOD generado: \"" + vod.getTitulo() + "\" -> " + play.get("urlStreamHLS"));
        paso(10, "Kubernetes Scale-Down", "Stream finalizado -> Réplicas reducidas a minPods=" + k8s.getPodsActivos().size());
        System.out.println("================================================================================\n");
    }

    public static void main(String[] args) {
        ejecutarFlujoSecuenciaUML();
    }
}
