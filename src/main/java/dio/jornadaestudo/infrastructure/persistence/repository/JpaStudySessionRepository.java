package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.infrastructure.persistence.entity.StudySessionEntity;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public class JpaStudySessionRepository implements StudySessionRepository {

    private final StudySessionEntityRepository entityRepository;

    public JpaStudySessionRepository(StudySessionEntityRepository entityRepository) {
        this.entityRepository = entityRepository;
    }

    @Override
    public StudySession save(StudySession session) {
        var entity = StudySessionEntity.from(session);
        return entityRepository.save(entity).toDomain();
    }

    @Override
    public List<StudySession> findAll() {
        return entityRepository.findAllByOrderByStudiedOnDesc().stream()
                .map(StudySessionEntity::toDomain)
                .toList();
    }

    @Override
    public List<StudySession> findAllByTopic(StudyTopic topic) {
        return entityRepository.findAllByTopicOrderByStudiedOnDesc(topic).stream()
                .map(StudySessionEntity::toDomain)
                .toList();
    }

    @Override
    public List<StudySession> findAllByStudiedOnBetween(LocalDate startDate, LocalDate endDate) {
        return entityRepository.findAllByStudiedOnBetweenOrderByStudiedOnDesc(startDate, endDate).stream()
                .map(StudySessionEntity::toDomain)
                .toList();
    }
}
