package ec.edu.udla.livestreaming.model.domain;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * Clase UML: MensajeChat (Chat en vivo con soporte de texto enriquecido y badges)
 */
public class MensajeChat {

    private final String idMensaje;
    private final String autorNombre;
    private final String textoEnriquecido;
    private final List<String> badges;
    private final Instant timestamp;

    public MensajeChat(String autorNombre, String textoEnriquecido, List<String> badges) {
        this.idMensaje = "msg_" + UUID.randomUUID().toString().substring(0, 8);
        this.autorNombre = autorNombre;
        this.textoEnriquecido = textoEnriquecido != null ? textoEnriquecido : "";
        this.badges = badges != null ? List.copyOf(badges) : List.of();
        this.timestamp = Instant.now();
    }

    public Map<String, Object> formatearRichText() {
        String raw = this.textoEnriquecido;
        boolean tieneEmotes = raw.matches(".*(?i)(:fire:|:rocket:|:gg:|🔥|🚀|🎮|💜|⭐|👏).*");
        boolean tieneFormato = raw.matches(".*(\\*\\*.+\\*\\*|\\*.+\\*|`.+`|@\\w+).*");

        String html = raw
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replaceAll("\\*\\*(.+?)\\*\\*", "<strong>$1</strong>")
                .replaceAll("\\*(.+?)\\*", "<em>$1</em>")
                .replaceAll("`(.+?)`", "<code>$1</code>")
                .replaceAll("@(\\w+)", "<span class=\"mention\">@$1</span>")
                .replaceAll("(?i):fire:", "🔥")
                .replaceAll("(?i):rocket:", "🚀")
                .replaceAll("(?i):gg:", "🎮");

        Map<String, Object> formatted = new LinkedHashMap<>();
        formatted.put("idMensaje", idMensaje);
        formatted.put("autorNombre", autorNombre);
        formatted.put("textoOriginal", raw);
        formatted.put("htmlEnriquecido", html);
        formatted.put("badges", badges);
        formatted.put("esRichText", tieneEmotes || tieneFormato || !badges.isEmpty());
        formatted.put("timestamp", timestamp.toString());
        return formatted;
    }

    public String serializarJSON() {
        Map<String, Object> f = formatearRichText();
        return String.format("{\"idMensaje\":\"%s\",\"autorNombre\":\"%s\",\"esRichText\":%s}",
                f.get("idMensaje"), f.get("autorNombre"), f.get("esRichText"));
    }
}
