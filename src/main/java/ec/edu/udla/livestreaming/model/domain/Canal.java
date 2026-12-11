package ec.edu.udla.livestreaming.model.domain;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

/**
 * Clase UML: Canal (agrega Suscripciones y compone el catálogo de VideoOnDemand)
 */
public class Canal {

    private final String idCanal;
    private final String nombre;
    private final String categoria;
    private final CreadorContenido creador;
    private int totalSeguidores;
    private final List<Suscripcion> suscripciones = new CopyOnWriteArrayList<>();
    private final List<VideoOnDemand> catalogoVODs = new CopyOnWriteArrayList<>();

    public Canal(String idCanal, String nombre, String categoria, CreadorContenido creador) {
        this.idCanal = (idCanal != null && !idCanal.isBlank())
                ? idCanal
                : "chn_" + UUID.randomUUID().toString().substring(0, 8);
        this.nombre = nombre;
        this.categoria = categoria;
        this.creador = creador;
        this.totalSeguidores = 120;
    }

    public void agregarSuscripcion(Suscripcion sub) {
        this.suscripciones.add(sub);
        this.totalSeguidores += 1;
    }

    public void registrarVOD(VideoOnDemand vod) {
        this.catalogoVODs.add(0, vod);
    }

    public List<VideoOnDemand> listarVODs() {
        return new ArrayList<>(catalogoVODs);
    }

    public Map<String, Object> serializar() {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("idCanal", idCanal);
        map.put("nombre", nombre);
        map.put("categoria", categoria);
        map.put("creador", creador != null ? creador.obtenerPerfil() : null);
        map.put("totalSeguidores", totalSeguidores);
        long subsPremium = suscripciones.stream()
                .filter(s -> s.isActiva() && !"FREE".equals(s.getNivelPlan()))
                .count();
        map.put("suscriptoresActivos", subsPremium);
        map.put("totalVODs", catalogoVODs.size());
        map.put("vods", catalogoVODs);
        return map;
    }

    public String getIdCanal() { return idCanal; }
    public String getNombre() { return nombre; }
    public String getCategoria() { return categoria; }
    public CreadorContenido getCreador() { return creador; }
    public int getTotalSeguidores() { return totalSeguidores; }
}
