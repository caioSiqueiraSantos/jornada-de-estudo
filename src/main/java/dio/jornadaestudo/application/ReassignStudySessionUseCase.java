package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.StudySessionOutput;
import dio.jornadaestudo.domain.DomainValidationException;
import dio.jornadaestudo.domain.StudySessionId;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class ReassignStudySessionUseCase {

    private final StudySessionRepository sessionRepository;
    private final StudyTopicRepository topicRepository;
    private final StudyThemeRepository themeRepository;

    public ReassignStudySessionUseCase(StudySessionRepository sessionRepository,
                                       StudyTopicRepository topicRepository,
                                       StudyThemeRepository themeRepository) {
        this.sessionRepository = sessionRepository;
        this.topicRepository = topicRepository;
        this.themeRepository = themeRepository;
    }

    @Tool(
            name = "reassign-study-session",
            description = "Remaneja uma sessão de estudo já registrada para outro tópico e, opcionalmente, para um tema específico dentro desse tópico."
    )
    public StudySessionOutput execute(
            @ToolParam(description = "ID UUID da sessão de estudo") String sessionId,
            @ToolParam(description = "Código do novo tópico") String targetTopic,
            @ToolParam(description = "ID UUID do novo tema específico (opcional)", required = false) String targetThemeId) {
        UUID parsedSessionId;
        try {
            parsedSessionId = UUID.fromString(sessionId);
        } catch (Exception ex) {
            throw new DomainValidationException("ID de sessão inválido.");
        }

        UUID parsedThemeId = null;
        if (targetThemeId != null && !targetThemeId.isBlank()) {
            try {
                parsedThemeId = UUID.fromString(targetThemeId);
            } catch (Exception ex) {
                throw new DomainValidationException("ID de tema inválido.");
            }
        }

        return execute(parsedSessionId, targetTopic, parsedThemeId);
    }

    public StudySessionOutput execute(UUID sessionId, String targetTopic, UUID targetThemeId) {
        var existing = sessionRepository.findById(new StudySessionId(sessionId))
                .orElseThrow(() -> new DomainValidationException("Sessão de estudo não encontrada."));

        String normalizedTopic = StudyTopic.normalizeCode(targetTopic);
        if (!topicRepository.existsByCode(normalizedTopic)) {
            throw new DomainValidationException("O tópico de destino '" + targetTopic + "' não existe.");
        }

        StudyTheme resolvedTheme = null;
        if (targetThemeId != null) {
            resolvedTheme = themeRepository.findById(targetThemeId)
                    .orElseThrow(() -> new DomainValidationException("Tema de destino não encontrado."));
            if (!resolvedTheme.getTopicCode().equals(normalizedTopic)) {
                throw new DomainValidationException("O tema escolhido não pertence ao tópico selecionado.");
            }
        }

        var updated = existing.reassign(normalizedTopic, resolvedTheme != null ? resolvedTheme.getId() : null);
        var saved = sessionRepository.save(updated);
        return StudySessionOutput.from(saved, resolvedTheme != null ? resolvedTheme.getName() : null);
    }
}
