package dio.jornadaestudo.application.output;

import dio.jornadaestudo.domain.StudyTheme;

public record StudyThemeOutput(
        String id,
        String topicCode,
        String name,
        String description
) {
    public static StudyThemeOutput from(StudyTheme theme) {
        return new StudyThemeOutput(
                theme.getId().toString(),
                theme.getTopicCode(),
                theme.getName(),
                theme.getDescription()
        );
    }
}
