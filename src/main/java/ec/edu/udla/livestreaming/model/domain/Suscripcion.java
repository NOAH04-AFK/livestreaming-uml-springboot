package ec.edu.udla.livestreaming.model.domain;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

/**
 * Clase UML: Suscripcion (planes FREE, PREMIUM, VIP)
 */
public class Suscripcion {

    private final String idSuscripcion;
    private final String idCanal;
    private final String idEspectador;
    private final String nivelPlan;
    private final double precioMensualUSD;
    private final boolean libreDeAnuncios;
    private final List<String> badges;
    private boolean activa;
    private final String fechaInicio;

    public Suscripcion(String idCanal, String idEspectador, String planSolicitado) {
        String normalized = planSolicitado != null ? planSolicitado.toUpperCase() : "FREE";
        this.idSuscripcion = "sub_" + UUID.randomUUID().toString().substring(0, 8);
        this.idCanal = idCanal;
        this.idEspectador = idEspectador;

        switch (normalized) {
            case "VIP" -> {
                this.nivelPlan = "VIP";
                this.precioMensualUSD = 9.99;
                this.libreDeAnuncios = true;
                this.badges = List.of("VIP_FOUNDER", "SIN_ADS", "EMOTES_HD");
            }
            case "PREMIUM" -> {
                this.nivelPlan = "PREMIUM";
                this.precioMensualUSD = 4.99;
                this.libreDeAnuncios = true;
                this.badges = List.of("SUB_PREMIUM", "SIN_ADS");
            }
            default -> {
                this.nivelPlan = "FREE";
                this.precioMensualUSD = 0.0;
                this.libreDeAnuncios = false;
                this.badges = List.of("FREE");
            }
        }
        this.activa = true;
        this.fechaInicio = Instant.now().toString();
    }

    public boolean validarBeneficios() {
        return activa && libreDeAnuncios;
    }

    public void cancelar() {
        this.activa = false;
    }

    public String getIdSuscripcion() { return idSuscripcion; }
    public String getIdCanal() { return idCanal; }
    public String getIdEspectador() { return idEspectador; }
    public String getNivelPlan() { return nivelPlan; }
    public double getPrecioMensualUSD() { return precioMensualUSD; }
    public boolean isLibreDeAnuncios() { return libreDeAnuncios; }
    public List<String> getBadges() { return badges; }
    public boolean isActiva() { return activa; }
    public String getFechaInicio() { return fechaInicio; }
}
