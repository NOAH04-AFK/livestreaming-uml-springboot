package ec.edu.udla.livestreaming.model.client;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Clase concreta UML: ClienteWeb extends ClientePlataforma
 */
public class ClienteWeb extends ClientePlataforma {

    private final String navegador;
    private final boolean soportaWebRTC;

    public ClienteWeb(String idSesion, String navegador, boolean soportaWebRTC) {
        super(idSesion, 14);
        this.navegador = navegador;
        this.soportaWebRTC = soportaWebRTC;
    }

    public String renderizarPlayerWeb() {
        return String.format("[ClienteWeb %s] Reproductor adaptativo HLS/WebRTC activo (%dms)", navegador, latenciaMs);
    }

    public Map<String, Object> capturarCamaraWebRTC() {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("protocolo", "WebRTC/SRTP");
        info.put("resolucion", "1920x1080@60fps");
        info.put("codecVideo", "H.264 High Profile");
        info.put("codecAudio", "Opus 48kHz Stereo");
        info.put("activo", soportaWebRTC);
        return info;
    }

    public String getNavegador() {
        return navegador;
    }

    public boolean isSoportaWebRTC() {
        return soportaWebRTC;
    }
}
