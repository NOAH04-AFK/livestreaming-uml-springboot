package ec.edu.udla.livestreaming;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Aplicación Principal Java 17 + Spring Boot 3.2
 * Plataforma NextGen Live Streaming (Web & App Móvil) basada en Modelado UML (draw.io).
 */
@SpringBootApplication
public class LiveStreamingApplication {

    public static void main(String[] args) {
        SpringApplication.run(LiveStreamingApplication.class, args);
        System.out.println("\n======================================================================");
        System.out.println("  PLATAFORMA LIVE STREAMING (JAVA 17 + SPRING BOOT) EN EJECUCION");
        System.out.println("  Demo Interactiva Web & App Movil: http://localhost:3000");
        System.out.println("  Documento Diagramas UML (PDF):    http://localhost:3000/diagramas-pdf");
        System.out.println("======================================================================\n");
    }
}
