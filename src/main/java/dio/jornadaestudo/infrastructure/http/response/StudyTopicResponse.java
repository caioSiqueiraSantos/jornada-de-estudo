package dio.jornadaestudo.infrastructure.http.response;

import dio.jornadaestudo.application.output.StudyTopicOutput;

import java.util.List;

public record StudyTopicResponse(
        String code,
        String name,
        String description,
        String color,
        boolean systemDefault,
        List<StudyThemeResponse> themes
) {
    public static StudyTopicResponse from(StudyTopicOutput output) {
        return new StudyTopicResponse(
                output.code(),
                output.name(),
                output.description(),
                output.color(),
                output.systemDefault(),
                output.themes().stream().map(StudyThemeResponse::from).toList()
        );
    }
}
