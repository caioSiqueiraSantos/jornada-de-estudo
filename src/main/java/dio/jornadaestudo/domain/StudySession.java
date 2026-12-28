package dio.jornadaestudo.domain;

import lombok.Getter;

import java.time.LocalDate;

@Getter
public class StudySession {

    private static final int MAX_MINUTES_PER_SESSION = 1440;

    private final StudySessionId id;
    private final StudyTopic topic;
    private final String description;
    private final int durationMinutes;
    private final LocalDate studiedOn;

    public StudySession(StudySessionId id,
                        StudyTopic topic,
                        String description,
                        int durationMinutes,
                        LocalDate studiedOn) {
        if (id == null) {
            throw new DomainValidationException("O ID da sessão de estudo é obrigatório.");
        }
        if (topic == null) {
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
        this.topic = topic;
        this.description = description.trim();
        this.durationMinutes = durationMinutes;
        this.studiedOn = studiedOn;
    }

    public static StudySession create(StudyTopic topic,
                                      String description,
                                      int durationMinutes,
                                      LocalDate studiedOn) {
        return new StudySession(
                StudySessionId.generate(),
                topic,
                description,
                durationMinutes,
                studiedOn != null ? studiedOn : LocalDate.now()
        );
    }
}
