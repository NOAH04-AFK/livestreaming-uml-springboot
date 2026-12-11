package ec.edu.udla.livestreaming.model.client;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Clase concreta UML: ClienteAppMovil extends ClientePlataforma
 */
public class ClienteAppMovil extends ClientePlataforma {

    private final String sistemaOperativo;
    private final boolean notificacionesPush;

    public ClienteAppMovil(String idSesion, String sistemaOperativo, boolean notificacionesPush) {
        super(idSesion, 22);
        this.sistemaOperativo = sistemaOperativo;
        this.notificacionesPush = notificacionesPush;
    }

    public String activarModoNativoMovil() {
        return String.format("[ClienteAppMovil %s] Modo nativo vertical/PiP activado (Push=%s)",
                sistemaOperativo, notificacionesPush);
    }

    public Map<String, Object> transmitirDesdeMovil() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("protocolo", "RTMP/QUIC Mobile Ingest");
        info.put("resolucion", "1080x1920@60fps");
        info.put("codecVideo", "HEVC/H.264 Hardware Encoder");
        info.put("codecAudio", "AAC-LC 128kbps");
        info.put("estabilizacionActiva", true);
        return info;
    }

    public String getSistemaOperativo() {
        return sistemaOperativo;
    }

    public boolean isNotificacionesPush() {
        return notificacionesPush;
    }
}
