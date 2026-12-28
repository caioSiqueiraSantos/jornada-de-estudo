package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.StudySessionOutput;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTopic;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ListStudySessionsByTopicUseCase {

    private final StudySessionRepository repository;

    public ListStudySessionsByTopicUseCase(StudySessionRepository repository) {
        this.repository = repository;
    }

    @Tool(name = "list-study-sessions-by-topic", description = "Lista todas as sessões de estudo de um tópico técnico específico. Se nenhum tópico for informado, retorna todas as sessões.")
    public List<StudySessionOutput> execute(
            @ToolParam(description = "Tópico técnico a filtrar (opcional)", required = false) StudyTopic topic) {
        var sessions = topic == null
                ? repository.findAll()
                : repository.findAllByTopic(topic);

        return sessions.stream()
                .map(StudySessionOutput::from)
                .toList();
    }
}
