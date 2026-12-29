package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.StudyTopicOutput;
import dio.jornadaestudo.domain.DomainValidationException;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CreateTopicUseCase {

    private final StudyTopicRepository topicRepository;

    public CreateTopicUseCase(StudyTopicRepository topicRepository) {
        this.topicRepository = topicRepository;
    }

    public StudyTopicOutput execute(String name, String description, String color) {
        var candidate = StudyTopic.create(name, description, color);
        if (topicRepository.existsByCode(candidate.getCode())) {
            throw new DomainValidationException("Já existe um tópico cadastrado com o nome '" + candidate.getName() + "'.");
        }
        var saved = topicRepository.save(candidate);
        return StudyTopicOutput.from(saved, List.of());
    }
}
