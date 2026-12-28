package dio.jornadaestudo.application.output;

import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudyTopic;

import java.time.LocalDate;

public record StudySessionOutput(
        String id,
        StudyTopic topic,
        String description,
        int durationMinutes,
        LocalDate studiedOn
) {
    public static StudySessionOutput from(StudySession session) {
        return new StudySessionOutput(
                session.getId().value().toString(),
                session.getTopic(),
                session.getDescription(),
                session.getDurationMinutes(),
                session.getStudiedOn()
        );
    }
}
