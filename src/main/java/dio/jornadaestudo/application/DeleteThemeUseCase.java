package dio.jornadaestudo.application;

import dio.jornadaestudo.domain.DomainValidationException;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class DeleteThemeUseCase {

    private final StudyThemeRepository themeRepository;
    private final StudySessionRepository sessionRepository;

    public DeleteThemeUseCase(StudyThemeRepository themeRepository,
                              StudySessionRepository sessionRepository) {
        this.themeRepository = themeRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional
    public void execute(String topicCode, UUID themeId) {
        String normalizedTopic = StudyTopic.normalizeCode(topicCode);
        var theme = themeRepository.findById(themeId)
                .orElseThrow(() -> new DomainValidationException("Tema não encontrado."));
        if (!theme.getTopicCode().equals(normalizedTopic)) {
            throw new DomainValidationException("O tema informado não pertence a este tópico.");
        }
        sessionRepository.clearThemeFromSessions(themeId);
        themeRepository.deleteById(themeId);
    }
}
