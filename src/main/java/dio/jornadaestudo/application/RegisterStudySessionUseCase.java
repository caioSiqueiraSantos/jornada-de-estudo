package dio.jornadaestudo.application;

import dio.jornadaestudo.application.input.RegisterStudySessionInput;
import dio.jornadaestudo.application.output.StudySessionOutput;
import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
public class RegisterStudySessionUseCase {

    private final StudySessionRepository sessionRepository;
    private final StudyTopicRepository topicRepository;
    private final StudyThemeRepository themeRepository;

    public RegisterStudySessionUseCase(StudySessionRepository sessionRepository,
                                       StudyTopicRepository topicRepository,
                                       StudyThemeRepository themeRepository) {
        this.sessionRepository = sessionRepository;
        this.topicRepository = topicRepository;
        this.themeRepository = themeRepository;
    }

    @Tool(
            name = "register-study-session",
            description = "Registra uma nova sessão de estudo com tópico, tema específico opcional, descrição, duração em minutos e data. Se o tópico informado não corresponder a nenhum tópico cadastrado, ele será automaticamente salvo em OTHER."
    )
    public StudySessionOutput execute(RegisterStudySessionInput input) {
        String resolvedTopicCode = resolveTopicCodeOrFallback(input.topic());
        StudyTheme resolvedTheme = resolveTheme(resolvedTopicCode, input.themeId(), input.themeName());

        var session = StudySession.create(
                resolvedTopicCode,
                resolvedTheme != null ? resolvedTheme.getId() : null,
                input.description(),
                input.durationMinutes(),
                input.studiedOn()
        );
        var saved = sessionRepository.save(session);
        return StudySessionOutput.from(saved, resolvedTheme != null ? resolvedTheme.getName() : null);
    }

    private String resolveTopicCodeOrFallback(String requestedTopic) {
        if (requestedTopic == null || requestedTopic.isBlank()) {
            return StudyTopic.OTHER_CODE;
        }
        String normalized = StudyTopic.normalizeCode(requestedTopic);
        if (topicRepository.existsByCode(normalized)) {
            return normalized;
        }

        List<StudyTopic> allTopics = topicRepository.findAll();
        String trimmed = requestedTopic.trim();
        for (StudyTopic topic : allTopics) {
            if (topic.getName().equalsIgnoreCase(trimmed)
                    || StudyTopic.normalizeCode(topic.getName()).equals(normalized)) {
                return topic.getCode();
            }
        }

        log.info("Tópico '{}' não encontrado no catálogo; classificando sessão em '{}'.", requestedTopic, StudyTopic.OTHER_CODE);
        return StudyTopic.OTHER_CODE;
    }

    private StudyTheme resolveTheme(String topicCode, UUID themeId, String themeName) {
        if (themeId != null) {
            var found = themeRepository.findById(themeId);
            if (found.isPresent() && found.get().getTopicCode().equals(topicCode)) {
                return found.get();
            }
            return null;
        }
        if (themeName != null && !themeName.isBlank()) {
            String trimmed = themeName.trim();
            String slug = StudyTopic.normalizeCode(trimmed);
            return themeRepository.findAllByTopicCode(topicCode).stream()
                    .filter(t -> t.getName().equalsIgnoreCase(trimmed)
                            || StudyTopic.normalizeCode(t.getName()).equals(slug))
                    .findFirst()
                    .orElse(null);
        }
        return null;
    }
}
