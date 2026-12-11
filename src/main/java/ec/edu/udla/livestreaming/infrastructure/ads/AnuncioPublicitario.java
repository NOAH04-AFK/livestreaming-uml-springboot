package ec.edu.udla.livestreaming.infrastructure.ads;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Clase UML: AnuncioPublicitario
 */
public class AnuncioPublicitario {

    private final String idAnuncio;
    private final String anunciante;
    private final String formato;
    private final int duracionSeg;
    private final double cpmUSD;
    private final String tituloCampana;
    private final String ctaUrl;
    private final String creadoEn;

    public AnuncioPublicitario(String anunciante, String formato, int duracionSeg,
                               double cpmUSD, String tituloCampana, String ctaUrl) {
        this.idAnuncio = "ad_" + UUID.randomUUID().toString().substring(0, 8);
        this.anunciante = anunciante;
        this.formato = formato;
        this.duracionSeg = duracionSeg;
        this.cpmUSD = cpmUSD;
        this.tituloCampana = tituloCampana;
        this.ctaUrl = ctaUrl != null ? ctaUrl : "https://ads.google.com";
        this.creadoEn = Instant.now().toString();
    }

    public Map<String, Object> obtenerCreativo() {
        Map<String, Object> creativo = new LinkedHashMap<>();
        creativo.put("idAnuncio", idAnuncio);
        creativo.put("anunciante", anunciante);
        creativo.put("formato", formato);
        creativo.put("duracionSeg", duracionSeg);
        creativo.put("cpmUSD", cpmUSD);
        creativo.put("tituloCampana", tituloCampana);
        creativo.put("ctaUrl", ctaUrl);
        creativo.put("redPublicitaria", "Google Ads IMA SDK v3 (Spring Boot Adapter)");
        return creativo;
    }

    public String getIdAnuncio() { return idAnuncio; }
    public String getAnunciante() { return anunciante; }
    public String getFormato() { return formato; }
    public int getDuracionSeg() { return duracionSeg; }
    public double getCpmUSD() { return cpmUSD; }
    public String getTituloCampana() { return tituloCampana; }
}
