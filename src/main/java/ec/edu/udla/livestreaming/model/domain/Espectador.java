package ec.edu.udla.livestreaming.model.domain;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Clase concreta UML: Espectador extends Usuario
 */
public class Espectador extends Usuario {

    private final List<Suscripcion> suscripciones = new CopyOnWriteArrayList<>();

    public Espectador(String idUsuario, String nombreUsuario, String email) {
        super(idUsuario, nombreUsuario, email, "ESPECTADOR");
    }

    public Suscripcion suscribirse(Canal canal, String plan) {
        for (Suscripcion s : suscripciones) {
            if (s.getIdCanal().equals(canal.getIdCanal()) && s.isActiva()) {
                s.cancelar();
            }
        }
        Suscripcion nueva = new Suscripcion(canal.getIdCanal(), this.idUsuario, plan);
        suscripciones.add(nueva);
        canal.agregarSuscripcion(nueva);
        return nueva;
    }

    public Suscripcion obtenerSuscripcionCanal(String idCanal) {
        return suscripciones.stream()
                .filter(s -> s.getIdCanal().equals(idCanal) && s.isActiva())
                .findFirst()
                .orElse(null);
    }

    public boolean tieneSuscripcionActiva(String idCanal) {
        Suscripcion sub = obtenerSuscripcionCanal(idCanal);
        return sub != null && sub.validarBeneficios();
    }

    public List<Suscripcion> getSuscripciones() {
        return suscripciones;
    }
}
