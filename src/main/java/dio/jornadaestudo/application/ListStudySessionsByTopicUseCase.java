package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.StudySessionOutput;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ListStudySessionsByTopicUseCase {

    private final StudySessionRepository repository;
    private final StudyThemeRepository themeRepository;

    public ListStudySessionsByTopicUseCase(StudySessionRepository repository,
                                           StudyThemeRepository themeRepository) {
        this.repository = repository;
        this.themeRepository = themeRepository;
    }

    @Tool(
            name = "list-study-sessions-by-topic",
            description = "Lista sessões de estudo de um tópico específico (pelo código). Se nenhum tópico for informado, retorna todas as sessões."
    )
    public List<StudySessionOutput> execute(
            @ToolParam(description = "Código do tópico a filtrar (opcional)", required = false) String topic) {
        return execute(topic, null);
    }

    public List<StudySessionOutput> execute(String topic, UUID themeId) {
        String normalizedTopic = (topic == null || topic.isBlank()) ? null : StudyTopic.normalizeCode(topic);
        var sessions = normalizedTopic == null
                ? repository.findAll()
                : (themeId != null
                    ? repository.findAllByTopicAndThemeId(normalizedTopic, themeId)
                    : repository.findAllByTopic(normalizedTopic));

        Map<UUID, String> themeNames = themeRepository.findAll().stream()
                .collect(Collectors.toMap(StudyTheme::getId, StudyTheme::getName, (a, b) -> a));

        return sessions.stream()
                .map(session -> StudySessionOutput.from(
                        session,
                        session.getThemeId() != null ? themeNames.get(session.getThemeId()) : null
                ))
                .toList();
    }
}
