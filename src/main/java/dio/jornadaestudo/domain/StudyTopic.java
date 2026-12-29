package dio.jornadaestudo.domain;

import lombok.Getter;

import java.text.Normalizer;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

@Getter
public class StudyTopic {

    public static final String OTHER_CODE = "OTHER";
    public static final String DEFAULT_COLOR = "#1d4ed8";

    private static final int MAX_CODE_LENGTH = 50;
    private static final int MAX_NAME_LENGTH = 80;
    private static final int MAX_DESC_LENGTH = 240;
    private static final Pattern HEX_COLOR_PATTERN = Pattern.compile("^#[0-9a-fA-F]{6}$");

    private final String code;
    private final String name;
    private final String description;
    private final String color;
    private final boolean systemDefault;
    private final Instant createdAt;

    public StudyTopic(String code,
                      String name,
                      String description,
                      String color,
                      boolean systemDefault,
                      Instant createdAt) {
        if (code == null || code.isBlank()) {
            throw new DomainValidationException("O código do tópico é obrigatório.");
        }
        String normalizedCode = normalizeCode(code);
        if (normalizedCode.isBlank()) {
            throw new DomainValidationException("O código do tópico é inválido.");
        }
        if (normalizedCode.length() > MAX_CODE_LENGTH) {
            throw new DomainValidationException(
                    "O código do tópico deve ter no máximo " + MAX_CODE_LENGTH + " caracteres."
            );
        }
        if (name == null || name.isBlank()) {
            throw new DomainValidationException("O nome do tópico é obrigatório.");
        }
        String trimmedName = name.trim();
        if (trimmedName.length() > MAX_NAME_LENGTH) {
            throw new DomainValidationException(
                    "O nome do tópico deve ter no máximo " + MAX_NAME_LENGTH + " caracteres."
            );
        }
        String trimmedDesc = description == null ? "" : description.trim();
        if (trimmedDesc.length() > MAX_DESC_LENGTH) {
            throw new DomainValidationException(
                    "A descrição do tópico deve ter no máximo " + MAX_DESC_LENGTH + " caracteres."
            );
        }
        String resolvedColor = (color == null || color.isBlank()) ? DEFAULT_COLOR : color.trim();
        if (!HEX_COLOR_PATTERN.matcher(resolvedColor).matches()) {
            throw new DomainValidationException("A cor do tópico deve estar no formato hexadecimal (#RRGGBB).");
        }

        this.code = normalizedCode;
        this.name = trimmedName;
        this.description = trimmedDesc;
        this.color = resolvedColor.toLowerCase(Locale.ROOT);
        this.systemDefault = systemDefault;
        this.createdAt = createdAt != null ? createdAt : Instant.now();
    }

    public static StudyTopic create(String name, String description, String color) {
        if (name == null || name.isBlank()) {
            throw new DomainValidationException("O nome do tópico é obrigatório.");
        }
        String code = slugify(name);
        if (code.isBlank()) {
            throw new DomainValidationException("Informe um nome válido contendo letras ou números para o tópico.");
        }
        return new StudyTopic(code, name, description, color, false, Instant.now());
    }

    public static String normalizeCode(String raw) {
        if (raw == null) return "";
        return slugify(raw);
    }

    public static String slugify(String raw) {
        if (raw == null) return "";
        String withoutAccents = Normalizer.normalize(raw.trim(), Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        String upper = withoutAccents.toUpperCase(Locale.ROOT)
                .replaceAll("[^A-Z0-9]+", "_")
                .replaceAll("^_+|_+$", "");
        if (upper.length() > MAX_CODE_LENGTH) {
            return upper.substring(0, MAX_CODE_LENGTH).replaceAll("_+$", "");
        }
        return upper;
    }

    public static List<StudyTopic> defaultTopics() {
        Instant base = Instant.ofEpochSecond(1704067200L);
        return List.of(
                new StudyTopic("JAVA", "Java", "Fundamentos da linguagem, JVM, coleções, streams e concorrência.", "#ea580c", true, base),
                new StudyTopic("SPRING_BOOT", "Spring Boot", "APIs REST, injeção de dependências, auto-configuração e testes.", "#16a34a", true, base.plusSeconds(1)),
                new StudyTopic("SPRING_AI", "Spring AI", "LLMs, prompts, Tool Calling, transcrição e síntese de voz.", "#1d4ed8", true, base.plusSeconds(2)),
                new StudyTopic("DATABASE", "Banco de Dados", "SQL, modelagem relacional, índices, JPA e migrações.", "#0284c7", true, base.plusSeconds(3)),
                new StudyTopic("ARCHITECTURE", "Arquitetura", "DDD, Clean Architecture, padrões de projeto e mensageria.", "#7c3aed", true, base.plusSeconds(4)),
                new StudyTopic("SECURITY", "Segurança", "Autenticação, OAuth2, JWT, Spring Security e boas práticas.", "#e11d48", true, base.plusSeconds(5)),
                new StudyTopic("DEVOPS", "DevOps", "Docker, CI/CD, observabilidade, cloud e automação.", "#0d9488", true, base.plusSeconds(6)),
                new StudyTopic(OTHER_CODE, "Outro", "Leituras complementares, assuntos diversos e itens para remanejar.", "#64748b", true, base.plusSeconds(7))
        );
    }

    public boolean isOther() {
        return OTHER_CODE.equals(this.code);
    }
}
