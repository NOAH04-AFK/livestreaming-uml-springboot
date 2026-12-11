package ec.edu.udla.livestreaming.model.client;

import ec.edu.udla.livestreaming.model.domain.Usuario;
import ec.edu.udla.livestreaming.service.ServicioLiveStreaming;
import java.util.Map;

/**
 * Clase abstracta UML: «abstract» ClientePlataforma
 * Paquete: Capa de Presentación Multiplataforma (Web & App Móvil)
 */
public abstract class ClientePlataforma {

    protected String idSesion;
    protected Usuario usuarioActual;
    protected int latenciaMs;

    protected ClientePlataforma(String idSesion, int latenciaMs) {
        this.idSesion = idSesion;
        this.latenciaMs = latenciaMs;
    }

    public boolean conectar(Usuario usuario) {
        if (usuario == null || !usuario.autenticar()) {
            return false;
        }
        this.usuarioActual = usuario;
        return true;
    }

    public Map<String, Object> reproducirStream(String idStream, ServicioLiveStreaming servicio) {
        if (this.usuarioActual == null) {
            throw new IllegalStateException("Debe conectar un usuario antes de reproducir un stream.");
        }
        return servicio.unirEspectador(idStream, this.usuarioActual, "PRE_ROLL");
    }

    public Map<String, Object> enviarChat(String idStream, String txt, ServicioLiveStreaming servicio) {
        if (this.usuarioActual == null) {
            throw new IllegalStateException("Debe conectar un usuario antes de enviar mensajes al chat.");
        }
        return servicio.publicarMensajeChat(idStream, this.usuarioActual, txt);
    }

    public String getIdSesion() {
        return idSesion;
    }

    public Usuario getUsuarioActual() {
        return usuarioActual;
    }

    public int getLatenciaMs() {
        return latenciaMs;
    }
}
