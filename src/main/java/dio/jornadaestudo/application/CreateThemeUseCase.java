package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.StudyThemeOutput;
import dio.jornadaestudo.domain.DomainValidationException;
import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import org.springframework.stereotype.Service;

@Service
public class CreateThemeUseCase {

    private final StudyTopicRepository topicRepository;
    private final StudyThemeRepository themeRepository;

    public CreateThemeUseCase(StudyTopicRepository topicRepository,
                              StudyThemeRepository themeRepository) {
        this.topicRepository = topicRepository;
        this.themeRepository = themeRepository;
    }

    public StudyThemeOutput execute(String topicCode, String name, String description) {
        String normalizedTopic = StudyTopic.normalizeCode(topicCode);
        if (!topicRepository.existsByCode(normalizedTopic)) {
            throw new DomainValidationException("O tópico informado não foi encontrado.");
        }
        if (name == null || name.isBlank()) {
            throw new DomainValidationException("O nome do tema é obrigatório.");
        }
        if (themeRepository.existsByTopicCodeAndNameIgnoreCase(normalizedTopic, name.trim())) {
            throw new DomainValidationException("Já existe um tema com o nome '" + name.trim() + "' neste tópico.");
        }
        var saved = themeRepository.save(StudyTheme.create(normalizedTopic, name, description));
        return StudyThemeOutput.from(saved);
    }
}
