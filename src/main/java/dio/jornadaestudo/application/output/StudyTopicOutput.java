package dio.jornadaestudo.application.output;

import dio.jornadaestudo.domain.StudyTopic;

import java.util.List;

public record StudyTopicOutput(
        String code,
        String name,
        String description,
        String color,
        boolean systemDefault,
        List<StudyThemeOutput> themes
) {
    public static StudyTopicOutput from(StudyTopic topic, List<StudyThemeOutput> themes) {
        return new StudyTopicOutput(
                topic.getCode(),
                topic.getName(),
                topic.getDescription(),
                topic.getColor(),
                topic.isSystemDefault(),
                themes
        );
    }
}
