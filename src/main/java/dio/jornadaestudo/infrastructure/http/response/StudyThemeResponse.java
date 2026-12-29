package dio.jornadaestudo.infrastructure.http.response;

import dio.jornadaestudo.application.output.StudyThemeOutput;

public record StudyThemeResponse(
        String id,
        String topicCode,
        String name,
        String description
) {
    public static StudyThemeResponse from(StudyThemeOutput output) {
        return new StudyThemeResponse(
                output.id(),
                output.topicCode(),
                output.name(),
                output.description()
        );
    }
}
