package dio.jornadaestudo.application.output;

import dio.jornadaestudo.domain.StudySession;

import java.time.LocalDate;

public record StudySessionOutput(
        String id,
        String topic,
        String themeId,
        String themeName,
        String description,
        int durationMinutes,
        LocalDate studiedOn
) {
    public static StudySessionOutput from(StudySession session, String themeName) {
        return new StudySessionOutput(
                session.getId().value().toString(),
                session.getTopic(),
                session.getThemeId() != null ? session.getThemeId().toString() : null,
                themeName,
                session.getDescription(),
                session.getDurationMinutes(),
                session.getStudiedOn()
        );
    }
}
