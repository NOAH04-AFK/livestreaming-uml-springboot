package ec.edu.udla.livestreaming;

import static org.junit.jupiter.api.Assertions.*;

import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.client.TestRestTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

/**
 * Suite de Pruebas de Integración JUnit 5 + Spring Boot Test
 * Verifica la correspondencia Diseño UML -> Implementación Java Spring Boot y todos los endpoints REST.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class LiveStreamingUmlIntegrationTest {

    @Autowired
    private TestRestTemplate restTemplate;

    @Test
    void flujoCompletoDiagramaSecuenciaConsolaDebeEjecutarseSinErrores() {
        assertDoesNotThrow(DemoConsolaRunner::ejecutarFlujoSecuenciaUML);
    }

    @Test
    @SuppressWarnings("unchecked")
    void endpointsRestSpringBootDebenEjecutarCicloCompletoLiveStreaming() {
        // 1. Verificar carga de interfaz Web/Móvil estática
        ResponseEntity<String> homeRes = restTemplate.getForEntity("/", String.class);
        assertEquals(HttpStatus.OK, homeRes.getStatusCode());
        assertNotNull(homeRes.getBody());
        assertTrue(homeRes.getBody().contains("StreamPulse"));

        // 2. Verificar estado inicial del backend Spring Boot
        ResponseEntity<Map> stateRes = restTemplate.getForEntity("/api/state?userId=usr_viewer_free", Map.class);
        assertEquals(HttpStatus.OK, stateRes.getStatusCode());
        Map<String, Object> state = stateRes.getBody();
        assertNotNull(state);
        assertEquals("Java 17 + Spring Boot 3.2.5", state.get("motorBackend"));

        var streams = (java.util.List<Map<String, Object>>) state.get("transmisionesActivas");
        assertFalse(streams.isEmpty());
        String idStream = String.valueOf(streams.get(0).get("idStream"));
        String idCanal = String.valueOf(streams.get(0).get("idCanal"));

        // 3. Usuario FREE recibe anuncio Google Ads
        ResponseEntity<Map> joinFree = restTemplate.postForEntity("/api/streams/join",
                Map.of("idStream", idStream, "userId", "usr_viewer_free", "formatoAnuncio", "PRE_ROLL"), Map.class);
        assertEquals(HttpStatus.OK, joinFree.getStatusCode());
        assertEquals("MONETIZADO_CON_GOOGLE_ADS", joinFree.getBody().get("acceso"));
        assertNotNull(joinFree.getBody().get("anuncio"));

        // 4. Usuario se suscribe a PREMIUM -> acceso directo sin anuncios
        ResponseEntity<Map> subRes = restTemplate.postForEntity("/api/subscribe",
                Map.of("idCanal", idCanal, "userId", "usr_viewer_free", "plan", "PREMIUM"), Map.class);
        assertEquals(HttpStatus.OK, subRes.getStatusCode());

        ResponseEntity<Map> joinPrem = restTemplate.postForEntity("/api/streams/join",
                Map.of("idStream", idStream, "userId", "usr_viewer_free"), Map.class);
        assertEquals("DIRECTO_SIN_ANUNCIOS", joinPrem.getBody().get("acceso"));

        // 5. Publicar mensaje con Texto Enriquecido en Chat -> Kafka -> Data Lake
        ResponseEntity<Map> chatRes = restTemplate.postForEntity("/api/streams/chat",
                Map.of("idStream", idStream, "userId", "usr_viewer_free", "texto", "Hola **Spring Boot** `Kafka` :fire:"), Map.class);
        assertEquals(HttpStatus.CREATED, chatRes.getStatusCode());
        Map<String, Object> msg = (Map<String, Object>) chatRes.getBody().get("mensaje");
        assertTrue(String.valueOf(msg.get("htmlEnriquecido")).contains("<strong>Spring Boot</strong>"));

        // 6. Simular pico de audiencia -> Auto-escalado Kubernetes HPA
        ResponseEntity<Map> k8sRes = restTemplate.postForEntity("/api/kubernetes/load",
                Map.of("idStream", idStream, "delta", 480), Map.class);
        assertEquals(HttpStatus.OK, k8sRes.getStatusCode());
        Map<String, Object> k8s = (Map<String, Object>) k8sRes.getBody().get("kubernetes");
        int replicas = ((Number) k8s.get("replicasActivas")).intValue();
        assertTrue(replicas >= 4, "Kubernetes HPA debe escalar a 4 o más pods contenedores");

        // 7. Crear Clip y Finalizar Stream -> Generación automática de VOD
        ResponseEntity<Map> clipRes = restTemplate.postForEntity("/api/tools",
                Map.of("idStream", idStream, "accion", "CREAR_CLIP", "duracionSeg", 30), Map.class);
        assertEquals(HttpStatus.OK, clipRes.getStatusCode());

        ResponseEntity<Map> endRes = restTemplate.postForEntity("/api/streams/end",
                Map.of("idStream", idStream), Map.class);
        assertEquals(HttpStatus.OK, endRes.getStatusCode());
        assertNotNull(endRes.getBody().get("vod"));
    }
}
