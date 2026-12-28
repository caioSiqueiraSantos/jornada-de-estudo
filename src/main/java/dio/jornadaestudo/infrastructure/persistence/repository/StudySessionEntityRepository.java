package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.infrastructure.persistence.entity.StudySessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface StudySessionEntityRepository extends JpaRepository<StudySessionEntity, UUID> {

    List<StudySessionEntity> findAllByTopicOrderByStudiedOnDesc(StudyTopic topic);

    List<StudySessionEntity> findAllByOrderByStudiedOnDesc();

    List<StudySessionEntity> findAllByStudiedOnBetweenOrderByStudiedOnDesc(LocalDate startDate, LocalDate endDate);
}
