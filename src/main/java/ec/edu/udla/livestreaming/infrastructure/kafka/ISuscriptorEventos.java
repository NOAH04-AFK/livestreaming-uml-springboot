package ec.edu.udla.livestreaming.infrastructure.kafka;

import java.util.Map;

/**
 * Interfaz funcional UML: «interface» ISuscriptorEventos (Patrón Publish-Subscribe)
 */
@FunctionalInterface
public interface ISuscriptorEventos {

    void onEventoRecibido(String topico, Map<String, Object> evento);
}
