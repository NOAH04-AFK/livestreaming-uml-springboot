package ec.edu.udla.livestreaming.infrastructure.ads;

import ec.edu.udla.livestreaming.infrastructure.kafka.KafkaBroker;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Component;

/**
 * Clase UML: «adapter» GoogleAdsAdapter implements IProveedorPublicidad
 */
@Component
public class GoogleAdsAdapter implements IProveedorPublicidad {

    private record Campana(String anunciante, String titulo, double cpm) {}

    private static final Map<String, List<Campana>> CATALOGO = Map.of(
            "Gaming", List.of(
                    new Campana("HyperX Cloud Gaming", "Auriculares Inalámbricos Ultra-Low Latency", 8.5),
                    new Campana("NVIDIA GeForce RTX", "Streaming con Encoder AV1 de Nueva Generación", 11.2)
            ),
            "Tecnologia", List.of(
                    new Campana("Google Cloud Platform", "Escala tu Arquitectura Spring Boot con GKE y Apache Kafka", 14.0),
                    new Campana("JetBrains IntelliJ IDEA", "Modelado UML y Desarrollo Java Enterprise en la Nube", 9.8)
            ),
            "General", List.of(
                    new Campana("Spotify Premium", "Música sin interrupciones para tus sesiones", 7.4),
                    new Campana("Samsung Galaxy S25", "App Móvil 120Hz lista para Live Streaming 5G", 10.5)
            )
    );

    private final String idCuentaPublisher = "pub-udla-springboot-2026";
    private final String endpointGoogleIma = "https://pubads.g.doubleclick.net/gampad/live/ads";
    private int impresionesTotales = 0;
    private double ingresosEstimadosUSD = 0.0;
    private AnuncioPublicitario ultimoAnuncio;
    private final KafkaBroker kafkaBroker;

    public GoogleAdsAdapter(KafkaBroker kafkaBroker) {
        this.kafkaBroker = kafkaBroker;
    }

    @Override
    public synchronized AnuncioPublicitario solicitarAnuncio(String cat, String fmt) {
        List<Campana> pool = CATALOGO.getOrDefault(cat, CATALOGO.get("General"));
        Campana item = pool.get(impresionesTotales % pool.size());
        int duracion = "BANNER_OVERLAY".equalsIgnoreCase(fmt) ? 10 : 15;

        AnuncioPublicitario anuncio = new AnuncioPublicitario(
                item.anunciante(),
                fmt != null ? fmt : "PRE_ROLL",
                duracion,
                item.cpm(),
                item.titulo(),
                "https://ads.google.com"
        );
        this.ultimoAnuncio = anuncio;
        return anuncio;
    }

    @Override
    public synchronized Map<String, Object> registrarImpresion(String idAnuncio, String idUser) {
        this.impresionesTotales += 1;
        double cpm = ultimoAnuncio != null ? ultimoAnuncio.getCpmUSD() : 8.5;
        this.ingresosEstimadosUSD = Math.round((this.ingresosEstimadosUSD + (cpm / 1000.0)) * 10000.0) / 10000.0;

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("idAnuncio", idAnuncio);
        payload.put("idEspectador", idUser);
        payload.put("publisher", idCuentaPublisher);
        payload.put("impresionesTotales", impresionesTotales);
        payload.put("ingresosEstimadosUSD", ingresosEstimadosUSD);
        payload.put("timestamp", Instant.now().toString());

        if (kafkaBroker != null) {
            kafkaBroker.publicar("stream.ads", idAnuncio, payload);
        }
        return payload;
    }

    public synchronized Map<String, Object> obtenerMetricasPublicidad() {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("proveedor", "Google Ads (IMA Live Adapter • Spring Boot)");
        m.put("idCuentaPublisher", idCuentaPublisher);
        m.put("endpoint", endpointGoogleIma);
        m.put("impresionesTotales", impresionesTotales);
        m.put("ingresosEstimadosUSD", ingresosEstimadosUSD);
        m.put("ultimoAnuncio", ultimoAnuncio != null ? ultimoAnuncio.obtenerCreativo() : null);
        return m;
    }
}
