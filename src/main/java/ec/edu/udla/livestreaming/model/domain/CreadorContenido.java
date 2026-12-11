package ec.edu.udla.livestreaming.model.domain;

import ec.edu.udla.livestreaming.service.ServicioLiveStreaming;
import java.util.Map;

/**
 * Clase concreta UML: CreadorContenido extends Usuario
 */
public class CreadorContenido extends Usuario {

    private final String biografia;
    private final boolean streamerVerificado;

    public CreadorContenido(String idUsuario, String nombreUsuario, String email,
                            String biografia, boolean streamerVerificado) {
        super(idUsuario, nombreUsuario, email, "CREADOR");
        this.biografia = biografia;
        this.streamerVerificado = streamerVerificado;
    }

    public TransmisionEnVivo iniciarDirecto(Canal canal, String titulo,
                                            ServicioLiveStreaming servicio, String calidad) {
        return servicio.iniciarTransmision(canal.getIdCanal(), titulo, calidad != null ? calidad : "1080p60");
    }

    public Map<String, Object> usarHerramienta(HerramientaCreacionContenido h, String acc, Map<String, Object> params) {
        if ("CAMBIAR_ESCENA".equalsIgnoreCase(acc)) {
            String escena = (String) params.getOrDefault("escena", "Estudio Principal 1080p60");
            return h.cambiarEscena(escena);
        }
        if ("APLICAR_OVERLAY".equalsIgnoreCase(acc)) {
            String tipo = (String) params.getOrDefault("tipo", "LIVE_BANNER");
            String texto = (String) params.getOrDefault("texto", "¡Bienvenidos al directo!");
            return h.aplicarOverlay(tipo, texto);
        }
        if ("CREAR_CLIP".equalsIgnoreCase(acc) || "CREAR_CLIP_Y_OVERLAY".equalsIgnoreCase(acc)) {
            Object overlayTxt = params.get("overlayTexto");
            if (overlayTxt != null) {
                h.aplicarOverlay("DESTACADO", overlayTxt.toString());
            }
            TransmisionEnVivo stream = (TransmisionEnVivo) params.get("stream");
            int duracion = params.get("duracionSeg") instanceof Number n ? n.intValue() : 30;
            return h.crearClipInstantaneo(stream, duracion);
        }
        throw new IllegalArgumentException("Acción de herramienta no reconocida: " + acc);
    }

    public String getBiografia() {
        return biografia;
    }

    public boolean isStreamerVerificado() {
        return streamerVerificado;
    }
}
