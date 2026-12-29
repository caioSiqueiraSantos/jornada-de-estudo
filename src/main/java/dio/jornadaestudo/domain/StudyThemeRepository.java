package dio.jornadaestudo.domain;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudyThemeRepository {

    StudyTheme save(StudyTheme theme);

    List<StudyTheme> findAll();

    List<StudyTheme> findAllByTopicCode(String topicCode);

    Optional<StudyTheme> findById(UUID id);

    boolean existsByTopicCodeAndNameIgnoreCase(String topicCode, String name);

    void deleteById(UUID id);

    void deleteAllByTopicCode(String topicCode);
}
