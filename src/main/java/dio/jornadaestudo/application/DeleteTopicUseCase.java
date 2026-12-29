package dio.jornadaestudo.application;

import dio.jornadaestudo.domain.DomainValidationException;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeleteTopicUseCase {

    private final StudyTopicRepository topicRepository;
    private final StudyThemeRepository themeRepository;
    private final StudySessionRepository sessionRepository;

    public DeleteTopicUseCase(StudyTopicRepository topicRepository,
                              StudyThemeRepository themeRepository,
                              StudySessionRepository sessionRepository) {
        this.topicRepository = topicRepository;
        this.themeRepository = themeRepository;
        this.sessionRepository = sessionRepository;
    }

    @Transactional
    public void execute(String code) {
        String normalized = StudyTopic.normalizeCode(code);
        var topic = topicRepository.findByCode(normalized)
                .orElseThrow(() -> new DomainValidationException("Tópico não encontrado."));
        if (topic.isOther()) {
            throw new DomainValidationException("O tópico 'Outro' não pode ser removido pois serve como destino padrão.");
        }
        sessionRepository.moveSessionsToTopic(topic.getCode(), StudyTopic.OTHER_CODE);
        themeRepository.deleteAllByTopicCode(topic.getCode());
        topicRepository.deleteByCode(topic.getCode());
    }
}
