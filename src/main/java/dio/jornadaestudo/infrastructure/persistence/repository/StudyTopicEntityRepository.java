package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.infrastructure.persistence.entity.StudyTopicEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StudyTopicEntityRepository extends JpaRepository<StudyTopicEntity, String> {

    List<StudyTopicEntity> findAllByOrderByCreatedAtAsc();
}
