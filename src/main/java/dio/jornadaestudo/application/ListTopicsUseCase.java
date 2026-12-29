package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.StudyThemeOutput;
import dio.jornadaestudo.application.output.StudyTopicOutput;
import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopicRepository;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ListTopicsUseCase {

    private final StudyTopicRepository topicRepository;
    private final StudyThemeRepository themeRepository;

    public ListTopicsUseCase(StudyTopicRepository topicRepository,
                             StudyThemeRepository themeRepository) {
        this.topicRepository = topicRepository;
        this.themeRepository = themeRepository;
    }

    @Tool(
            name = "list-topics-and-themes",
            description = "Lista todos os tópicos cadastrados e os temas específicos dentro de cada tópico."
    )
    public List<StudyTopicOutput> execute() {
        var topics = topicRepository.findAll();
        Map<String, List<StudyThemeOutput>> themesByTopic = themeRepository.findAll().stream()
                .map(StudyThemeOutput::from)
                .collect(Collectors.groupingBy(StudyThemeOutput::topicCode));

        return topics.stream()
                .map(topic -> StudyTopicOutput.from(
                        topic,
                        themesByTopic.getOrDefault(topic.getCode(), List.of())
                ))
                .toList();
    }

    public String formatCatalogForPrompt() {
        var topics = execute();
        if (topics.isEmpty()) {
            return "- OTHER (Outro)";
        }
        var sb = new StringBuilder();
        for (StudyTopicOutput topic : topics) {
            sb.append("- ").append(topic.code())
                    .append(" (").append(topic.name()).append(")");
            if (!topic.description().isBlank()) {
                sb.append(": ").append(topic.description());
            }
            if (!topic.themes().isEmpty()) {
                String themesList = topic.themes().stream()
                        .map(StudyThemeOutput::name)
                        .collect(Collectors.joining(", "));
                sb.append(" | Temas: ").append(themesList);
            }
            sb.append("\n");
        }
        return sb.toString().trim();
    }
}
