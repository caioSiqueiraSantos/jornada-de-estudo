package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import dio.jornadaestudo.infrastructure.persistence.entity.StudyTopicEntity;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public class JpaStudyTopicRepository implements StudyTopicRepository {

    private final StudyTopicEntityRepository entityRepository;

    public JpaStudyTopicRepository(StudyTopicEntityRepository entityRepository) {
        this.entityRepository = entityRepository;
    }

    @Override
    public StudyTopic save(StudyTopic topic) {
        return entityRepository.save(StudyTopicEntity.from(topic)).toDomain();
    }

    @Override
    public List<StudyTopic> findAll() {
        return entityRepository.findAllByOrderByCreatedAtAsc().stream()
                .map(StudyTopicEntity::toDomain)
                .toList();
    }

    @Override
    public Optional<StudyTopic> findByCode(String code) {
        String normalized = StudyTopic.normalizeCode(code);
        if (normalized.isBlank()) return Optional.empty();
        return entityRepository.findById(normalized).map(StudyTopicEntity::toDomain);
    }

    @Override
    public boolean existsByCode(String code) {
        String normalized = StudyTopic.normalizeCode(code);
        if (normalized.isBlank()) return false;
        return entityRepository.existsById(normalized);
    }

    @Override
    public void deleteByCode(String code) {
        String normalized = StudyTopic.normalizeCode(code);
        if (!normalized.isBlank()) {
            entityRepository.deleteById(normalized);
        }
    }
}
