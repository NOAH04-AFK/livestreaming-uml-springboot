package ec.edu.udla.livestreaming.infrastructure.ads;

import java.util.Map;

/**
 * Interfaz UML: «interface» IProveedorPublicidad
 */
public interface IProveedorPublicidad {

    AnuncioPublicitario solicitarAnuncio(String cat, String fmt);

    Map<String, Object> registrarImpresion(String idAnuncio, String idUser);
}
