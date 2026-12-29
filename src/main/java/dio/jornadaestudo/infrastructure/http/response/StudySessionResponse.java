package dio.jornadaestudo.infrastructure.http.response;

import dio.jornadaestudo.application.output.StudySessionOutput;

import java.time.LocalDate;

public record StudySessionResponse(
        String id,
        String topic,
        String themeId,
        String themeName,
        String description,
        int durationMinutes,
        LocalDate studiedOn
) {
    public static StudySessionResponse from(StudySessionOutput output) {
        return new StudySessionResponse(
                output.id(),
                output.topic(),
                output.themeId(),
                output.themeName(),
                output.description(),
                output.durationMinutes(),
                output.studiedOn()
        );
    }
}
