package ec.edu.udla.livestreaming.infrastructure.cloud;

import java.util.UUID;

/**
 * Clase UML: «container» PodContenedor
 */
public class PodContenedor {

    private final String idPod;
    private int usoCpuPorcentaje;
    private int memoriaMB;
    private int conexionesActivas;
    private final String estado;

    public PodContenedor(int indice, int usoCpuPorcentaje, int conexionesActivas) {
        this.idPod = String.format("springboot-pod-%02d-%s",
                indice, UUID.randomUUID().toString().substring(0, 4));
        this.usoCpuPorcentaje = usoCpuPorcentaje;
        this.memoriaMB = 512 + indice * 32;
        this.conexionesActivas = conexionesActivas;
        this.estado = "RUNNING";
    }

    public void actualizarMetricas(int cargaCpu, int conexiones) {
        this.usoCpuPorcentaje = Math.min(96, Math.max(12, cargaCpu));
        this.conexionesActivas = Math.max(0, conexiones);
        this.memoriaMB = (int) Math.round(480 + this.usoCpuPorcentaje * 4.5);
    }

    public String getIdPod() { return idPod; }
    public int getUsoCpuPorcentaje() { return usoCpuPorcentaje; }
    public int getMemoriaMB() { return memoriaMB; }
    public int getConexionesActivas() { return conexionesActivas; }
    public String getEstado() { return estado; }
}
