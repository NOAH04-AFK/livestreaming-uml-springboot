package ec.edu.udla.livestreaming.model.domain;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

/**
 * Clase abstracta UML: «abstract» Usuario
 */
public abstract class Usuario {

    protected String idUsuario;
    protected String nombreUsuario;
    protected String email;
    protected String rol;
    protected boolean autenticado;

    protected Usuario(String idUsuario, String nombreUsuario, String email, String rol) {
        this.idUsuario = (idUsuario != null && !idUsuario.isBlank())
                ? idUsuario
                : "usr_" + UUID.randomUUID().toString().substring(0, 8);
        this.nombreUsuario = nombreUsuario;
        this.email = email;
        this.rol = rol;
        this.autenticado = false;
    }

    public boolean autenticar() {
        this.autenticado = (nombreUsuario != null && !nombreUsuario.isBlank()
                && email != null && !email.isBlank());
        return this.autenticado;
    }

    public Map<String, Object> obtenerPerfil() {
        Map<String, Object> perfil = new LinkedHashMap<>();
        perfil.put("idUsuario", idUsuario);
        perfil.put("nombreUsuario", nombreUsuario);
        perfil.put("email", email);
        perfil.put("rol", rol);
        return perfil;
    }

    public String getIdUsuario() {
        return idUsuario;
    }

    public String getNombreUsuario() {
        return nombreUsuario;
    }

    public String getEmail() {
        return email;
    }

    public String getRol() {
        return rol;
    }
}
