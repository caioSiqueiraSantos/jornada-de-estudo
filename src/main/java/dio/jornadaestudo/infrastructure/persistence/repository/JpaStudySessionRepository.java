package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionId;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.infrastructure.persistence.entity.StudySessionEntity;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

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
    public Optional<StudySession> findById(StudySessionId id) {
        if (id == null) return Optional.empty();
        return entityRepository.findById(id.value()).map(StudySessionEntity::toDomain);
    }

    @Override
    public List<StudySession> findAll() {
        return entityRepository.findAllByOrderByStudiedOnDesc().stream()
                .map(StudySessionEntity::toDomain)
                .toList();
    }

    @Override
    public List<StudySession> findAllByTopic(String topicCode) {
        String normalized = StudyTopic.normalizeCode(topicCode);
        return entityRepository.findAllByTopicOrderByStudiedOnDesc(normalized).stream()
                .map(StudySessionEntity::toDomain)
                .toList();
    }

    @Override
    public List<StudySession> findAllByTopicAndThemeId(String topicCode, UUID themeId) {
        String normalized = StudyTopic.normalizeCode(topicCode);
        return entityRepository.findAllByTopicAndThemeIdOrderByStudiedOnDesc(normalized, themeId).stream()
                .map(StudySessionEntity::toDomain)
                .toList();
    }

    @Override
    public List<StudySession> findAllByStudiedOnBetween(LocalDate startDate, LocalDate endDate) {
        return entityRepository.findAllByStudiedOnBetweenOrderByStudiedOnDesc(startDate, endDate).stream()
                .map(StudySessionEntity::toDomain)
                .toList();
    }

    @Override
    @Transactional
    public void clearThemeFromSessions(UUID themeId) {
        entityRepository.clearThemeFromSessions(themeId);
    }

    @Override
    @Transactional
    public void moveThemeSessionsToTopic(UUID themeId, String toTopicCode) {
        entityRepository.moveThemeSessionsToTopic(themeId, StudyTopic.normalizeCode(toTopicCode));
    }

    @Override
    @Transactional
    public void moveSessionsToTopic(String fromTopicCode, String toTopicCode) {
        entityRepository.moveSessionsToTopic(
                StudyTopic.normalizeCode(fromTopicCode),
                StudyTopic.normalizeCode(toTopicCode)
        );
    }
}
