package dio.jornadaestudo.domain;

import lombok.Getter;

import java.time.Instant;
import java.util.UUID;

@Getter
public class StudyTheme {

    private static final int MAX_NAME_LENGTH = 80;
    private static final int MAX_DESC_LENGTH = 240;

    private final UUID id;
    private final String topicCode;
    private final String name;
    private final String description;
    private final Instant createdAt;

    public StudyTheme(UUID id,
                      String topicCode,
                      String name,
                      String description,
                      Instant createdAt) {
        if (id == null) {
            throw new DomainValidationException("O ID do tema é obrigatório.");
        }
        String normalizedTopic = StudyTopic.normalizeCode(topicCode);
        if (normalizedTopic.isBlank()) {
            throw new DomainValidationException("O tópico do tema é obrigatório.");
        }
        if (name == null || name.isBlank()) {
            throw new DomainValidationException("O nome do tema é obrigatório.");
        }
        String trimmedName = name.trim();
        if (trimmedName.length() > MAX_NAME_LENGTH) {
            throw new DomainValidationException(
                    "O nome do tema deve ter no máximo " + MAX_NAME_LENGTH + " caracteres."
            );
        }
        String trimmedDesc = description == null ? "" : description.trim();
        if (trimmedDesc.length() > MAX_DESC_LENGTH) {
            throw new DomainValidationException(
                    "A descrição do tema deve ter no máximo " + MAX_DESC_LENGTH + " caracteres."
            );
        }

        this.id = id;
        this.topicCode = normalizedTopic;
        this.name = trimmedName;
        this.description = trimmedDesc;
        this.createdAt = createdAt != null ? createdAt : Instant.now();
    }

    public static StudyTheme create(String topicCode, String name, String description) {
        return new StudyTheme(UUID.randomUUID(), topicCode, name, description, Instant.now());
    }

    public StudyTheme update(String newTopicCode, String newName, String newDescription) {
        return new StudyTheme(
                this.id,
                (newTopicCode == null || newTopicCode.isBlank()) ? this.topicCode : newTopicCode,
                newName,
                newDescription,
                this.createdAt
        );
    }
}
