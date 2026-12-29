package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.StudyThemeOutput;
import dio.jornadaestudo.domain.DomainValidationException;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class UpdateThemeUseCase {

    private final StudyTopicRepository topicRepository;
    private final StudyThemeRepository themeRepository;
    private final StudySessionRepository sessionRepository;

    public UpdateThemeUseCase(StudyTopicRepository topicRepository,
                              StudyThemeRepository themeRepository,
                              StudySessionRepository sessionRepository) {
        this.topicRepository = topicRepository;
        this.themeRepository = themeRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional
    public StudyThemeOutput execute(String currentTopicCode,
                                    UUID themeId,
                                    String targetTopicCode,
                                    String newName,
                                    String newDescription) {
        String normalizedCurrent = StudyTopic.normalizeCode(currentTopicCode);
        var existing = themeRepository.findById(themeId)
                .orElseThrow(() -> new DomainValidationException("Tema não encontrado."));

        if (!existing.getTopicCode().equals(normalizedCurrent)) {
            throw new DomainValidationException("O tema informado não pertence a este tópico.");
        }

        String resolvedTargetTopic = (targetTopicCode == null || targetTopicCode.isBlank())
                ? existing.getTopicCode()
                : StudyTopic.normalizeCode(targetTopicCode);

        if (!topicRepository.existsByCode(resolvedTargetTopic)) {
            throw new DomainValidationException("O tópico de destino informado não existe.");
        }

        String trimmedName = (newName == null || newName.isBlank()) ? existing.getName() : newName.trim();
        boolean nameChanged = !trimmedName.equalsIgnoreCase(existing.getName());
        boolean topicChanged = !resolvedTargetTopic.equals(existing.getTopicCode());

        if ((nameChanged || topicChanged)
                && themeRepository.existsByTopicCodeAndNameIgnoreCase(resolvedTargetTopic, trimmedName)) {
            throw new DomainValidationException(
                    "Já existe um tema com o nome '" + trimmedName + "' no tópico selecionado."
            );
        }

        String resolvedDescription = newDescription != null ? newDescription : existing.getDescription();
        var updated = existing.update(resolvedTargetTopic, trimmedName, resolvedDescription);
        var saved = themeRepository.save(updated);

        if (topicChanged) {
            sessionRepository.moveThemeSessionsToTopic(themeId, resolvedTargetTopic);
        }

        return StudyThemeOutput.from(saved);
    }
}
