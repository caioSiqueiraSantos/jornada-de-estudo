package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.infrastructure.persistence.entity.StudyThemeEntity;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public class JpaStudyThemeRepository implements StudyThemeRepository {

    private final StudyThemeEntityRepository entityRepository;

    public JpaStudyThemeRepository(StudyThemeEntityRepository entityRepository) {
        this.entityRepository = entityRepository;
    }

    @Override
    public StudyTheme save(StudyTheme theme) {
        return entityRepository.save(StudyThemeEntity.from(theme)).toDomain();
    }

    @Override
    public List<StudyTheme> findAll() {
        return entityRepository.findAllByOrderByNameAsc().stream()
                .map(StudyThemeEntity::toDomain)
                .toList();
    }

    @Override
    public List<StudyTheme> findAllByTopicCode(String topicCode) {
        String normalized = StudyTopic.normalizeCode(topicCode);
        return entityRepository.findAllByTopicCodeOrderByNameAsc(normalized).stream()
                .map(StudyThemeEntity::toDomain)
                .toList();
    }

    @Override
    public Optional<StudyTheme> findById(UUID id) {
        if (id == null) return Optional.empty();
        return entityRepository.findById(id).map(StudyThemeEntity::toDomain);
    }

    @Override
    public boolean existsByTopicCodeAndNameIgnoreCase(String topicCode, String name) {
        String normalized = StudyTopic.normalizeCode(topicCode);
        if (normalized.isBlank() || name == null || name.isBlank()) return false;
        return entityRepository.existsByTopicCodeAndNameIgnoreCase(normalized, name.trim());
    }

    @Override
    public void deleteById(UUID id) {
        entityRepository.deleteById(id);
    }

    @Override
    @Transactional
    public void deleteAllByTopicCode(String topicCode) {
        entityRepository.deleteAllByTopicCode(StudyTopic.normalizeCode(topicCode));
    }
}
