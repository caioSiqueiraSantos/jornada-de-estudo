package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.infrastructure.persistence.entity.StudyThemeEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface StudyThemeEntityRepository extends JpaRepository<StudyThemeEntity, UUID> {

    List<StudyThemeEntity> findAllByOrderByNameAsc();

    List<StudyThemeEntity> findAllByTopicCodeOrderByNameAsc(String topicCode);

    boolean existsByTopicCodeAndNameIgnoreCase(String topicCode, String name);

    void deleteAllByTopicCode(String topicCode);
}
