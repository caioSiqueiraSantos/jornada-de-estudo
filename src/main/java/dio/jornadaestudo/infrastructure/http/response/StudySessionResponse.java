package dio.jornadaestudo.infrastructure.http.response;

import dio.jornadaestudo.application.output.StudySessionOutput;
import dio.jornadaestudo.domain.StudyTopic;

import java.time.LocalDate;

public record StudySessionResponse(
        String id,
        StudyTopic topic,
        String description,
        int durationMinutes,
        LocalDate studiedOn
) {
    public static StudySessionResponse from(StudySessionOutput output) {
        return new StudySessionResponse(
                output.id(),
                output.topic(),
                output.description(),
                output.durationMinutes(),
                output.studiedOn()
        );
    }
}
