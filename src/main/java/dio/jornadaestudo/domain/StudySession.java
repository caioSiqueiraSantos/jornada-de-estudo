package dio.jornadaestudo.domain;

import lombok.Getter;

import java.time.LocalDate;
import java.util.UUID;

@Getter
public class StudySession {

    private static final int MAX_MINUTES_PER_SESSION = 1440;

    private final StudySessionId id;
    private final String topic;
    private final UUID themeId;
    private final String description;
    private final int durationMinutes;
    private final LocalDate studiedOn;

    public StudySession(StudySessionId id,
                        String topic,
                        UUID themeId,
                        String description,
                        int durationMinutes,
                        LocalDate studiedOn) {
        if (id == null) {
            throw new DomainValidationException("O ID da sessão de estudo é obrigatório.");
        }
        String normalizedTopic = StudyTopic.normalizeCode(topic);
        if (normalizedTopic.isBlank()) {
            throw new DomainValidationException("O tópico de estudo é obrigatório.");
        }
        if (description == null || description.isBlank()) {
            throw new DomainValidationException("A descrição da sessão de estudo é obrigatória.");
        }
        if (durationMinutes <= 0 || durationMinutes > MAX_MINUTES_PER_SESSION) {
            throw new DomainValidationException(
                    "A duração deve estar entre 1 e " + MAX_MINUTES_PER_SESSION + " minutos."
            );
        }
        if (studiedOn == null) {
            throw new DomainValidationException("A data do estudo é obrigatória.");
        }
        if (studiedOn.isAfter(LocalDate.now())) {
            throw new DomainValidationException("A data do estudo não pode estar no futuro.");
        }

        this.id = id;
        this.topic = normalizedTopic;
        this.themeId = themeId;
        this.description = description.trim();
        this.durationMinutes = durationMinutes;
        this.studiedOn = studiedOn;
    }

    public static StudySession create(String topic,
                                      String description,
                                      int durationMinutes,
                                      LocalDate studiedOn) {
        return create(topic, null, description, durationMinutes, studiedOn);
    }

    public static StudySession create(String topic,
                                      UUID themeId,
                                      String description,
                                      int durationMinutes,
                                      LocalDate studiedOn) {
        return new StudySession(
                StudySessionId.generate(),
                topic,
                themeId,
                description,
                durationMinutes,
                studiedOn != null ? studiedOn : LocalDate.now()
        );
    }

    public StudySession reassign(String newTopic, UUID newThemeId) {
        return new StudySession(
                this.id,
                newTopic,
                newThemeId,
                this.description,
                this.durationMinutes,
                this.studiedOn
        );
    }
}
