package dio.jornadaestudo.domain;

import java.util.List;
import java.util.Optional;

public interface StudyTopicRepository {

    StudyTopic save(StudyTopic topic);

    List<StudyTopic> findAll();

    Optional<StudyTopic> findByCode(String code);

    boolean existsByCode(String code);

    void deleteByCode(String code);
}
