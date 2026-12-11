# Plataforma NextGen de Live Streaming (Web & App Móvil) — Java 17 + Spring Boot
## Relación entre Modelado de Software UML (`draw.io`) e Implementación en Java con Spring Boot

**Repositorio Oficial en GitHub:** [https://github.com/NOAH04-AFK/livestreaming-uml-springboot](https://github.com/NOAH04-AFK/livestreaming-uml-springboot)

### Integrantes del Grupo
- **Jose Pumagaulli**
- **Jhon Lambert**
- **Jordy Comina**
- **Sebastian Minda**
- **Pablo Fernandez**

Este proyecto (`livestreaming-uml-springboot`) resuelve el escenario de **Modelado de Software (Diseño → Implementación)** para una plataforma de próxima generación de **Live Streaming** (Web y App Móvil) implementada en **Java 17 con Spring Boot 3.2**, manteniendo correspondencia directa 1 a 1 con los diagramas UML elaborados en **draw.io**.

Incluye capacidades en tiempo real para **transmisión de audio y video**, **chat en vivo con texto enriquecido**, **canales y suscripciones (`FREE`, `PREMIUM`, `VIP`)**, **generación automática de VODs (Videos On Demand)**, **herramientas para creación de contenido**, integración publicitaria con **Google Ads** (`GoogleAdsAdapter`), mensajería **Apache Kafka** bajo el patrón **Publish-Subscribe**, **Lago de Datos Clusterizado (Cloud Data Lake)** y auto-escalado dinámico de contenedores **Kubernetes (`KubernetesAutoScaler` HPA)**.

---

## 1. Entregables de Diseño UML (`draw.io` y Documento PDF)

1. **Documento PDF Oficial con ambos Diagramas UML y Matriz de Trazabilidad a Java Spring Boot:**
   - `Documento_Modelado_UML_LiveStreaming.pdf`
2. **Archivos Editables Nativos de `draw.io` (`https://app.diagrams.net` o Draw.io Desktop):**
   - `diagramas/Modelado_UML_LiveStreaming_Completo.drawio` *(Libro completo con las 2 páginas)*
   - `diagramas/Diagrama_Estructural_Clases.drawio` *(Diagrama Estructural — Diagrama de Clases UML)*
   - `diagramas/Diagrama_Comportamental_Secuencia.drawio` *(Diagrama Comportamental — Diagrama de Secuencia UML)*

---

## 2. Arquitectura del Código Fuente (Java 17 + Spring Boot 3.2)

```text
├── pom.xml                                        # Configuración Maven + Spring Boot 3.2.5 (Java 17)
├── Documento_Modelado_UML_LiveStreaming.pdf       # Documento PDF con los 2 diagramas UML + trazabilidad
├── INICIAR_DEMO.bat                               # Arranca Spring Boot y abre http://localhost:3000
├── EJECUTAR_DEMO_CONSOLA.bat                      # Ejecuta en consola los 25 pasos del Diagrama de Secuencia
├── diagramas/                                     # Archivos fuente editables .drawio y .svg
└── src/
    ├── main/
    │   ├── java/ec/edu/udla/livestreaming/
    │   │   ├── LiveStreamingApplication.java              # @SpringBootApplication principal
    │   │   ├── DemoConsolaRunner.java                     # Demo guiada por consola en Java
    │   │   ├── controller/
    │   │   │   └── LiveStreamingRestController.java       # @RestController + SseEmitter en tiempo real
    │   │   ├── service/
    │   │   │   └── ServicioLiveStreaming.java             # @Service Orquestador del dominio y la nube
    │   │   ├── model/
    │   │   │   ├── client/
    │   │   │   │   ├── ClientePlataforma.java             # abstract class ClientePlataforma
    │   │   │   │   ├── ClienteWeb.java                    # extends ClientePlataforma
    │   │   │   │   └── ClienteAppMovil.java               # extends ClientePlataforma
    │   │   │   └── domain/
    │   │   │       ├── Usuario.java                       # abstract class Usuario
    │   │   │       ├── CreadorContenido.java              # extends Usuario
    │   │   │       ├── Espectador.java                    # extends Usuario
    │   │   │       ├── Canal.java
    │   │   │       ├── Suscripcion.java
    │   │   │       ├── TransmisionEnVivo.java
    │   │   │       ├── MensajeChat.java
    │   │   │       ├── VideoOnDemand.java
    │   │   │       └── HerramientaCreacionContenido.java
    │   │   └── infrastructure/
    │   │       ├── ads/
    │   │       │   ├── IProveedorPublicidad.java          # interface IProveedorPublicidad
    │   │       │   ├── GoogleAdsAdapter.java              # @Component implements IProveedorPublicidad
    │   │       │   └── AnuncioPublicitario.java
    │   │       ├── kafka/
    │   │       │   ├── ISuscriptorEventos.java            # @FunctionalInterface ISuscriptorEventos
    │   │       │   └── KafkaBroker.java                   # @Component Patrón Publish-Subscribe
    │   │       └── cloud/
    │   │           ├── DataLakeCluster.java               # @Component implements ISuscriptorEventos
    │   │           ├── KubernetesAutoScaler.java          # @Component implements ISuscriptorEventos
    │   │           └── PodContenedor.java
    │   └── resources/
    │       ├── application.properties                     # Puerto 3000 y configuración Spring Boot
    │       └── static/                                    # Interfaz interactiva Web & Simulador App Móvil
    │           ├── index.html
    │           ├── styles.css
    │           └── app.js
    └── test/
        └── java/ec/edu/udla/livestreaming/
            └── LiveStreamingUmlIntegrationTest.java       # Suite de pruebas JUnit 5 + @SpringBootTest
```

---

## 3. Cómo Ejecutar la Demo Funcional en Java + Spring Boot

### Opción A: Con doble clic en Windows (Ejecuta el JAR compilado de Spring Boot)
Haga doble clic en **`INICIAR_DEMO.bat`**. Iniciará el servidor Tomcat embebido de Spring Boot y abrirá automáticamente **`http://localhost:3000`** en el navegador.

### Opción B: Desde IntelliJ IDEA
1. Abra la carpeta del proyecto en **IntelliJ IDEA** (detectará automáticamente `pom.xml` como proyecto Maven + Spring Boot).
2. Ejecute (`Run ▶`) la clase `ec.edu.udla.livestreaming.LiveStreamingApplication` para abrir la Demo Web & Móvil en `http://localhost:3000`.
3. O ejecute `ec.edu.udla.livestreaming.DemoConsolaRunner` para ver la traza completa por consola del Diagrama de Secuencia UML.

### Opción C: Desde línea de comandos con Maven / Java
```powershell
mvn spring-boot:run
# o ejecutando directamente el JAR empaquetado:
java -jar target/nextgen-livestreaming-uml-1.0.0.jar
```
