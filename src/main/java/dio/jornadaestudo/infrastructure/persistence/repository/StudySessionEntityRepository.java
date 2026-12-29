package dio.jornadaestudo.infrastructure.persistence.repository;

import dio.jornadaestudo.infrastructure.persistence.entity.StudySessionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface StudySessionEntityRepository extends JpaRepository<StudySessionEntity, UUID> {

    List<StudySessionEntity> findAllByTopicOrderByStudiedOnDesc(String topic);

    List<StudySessionEntity> findAllByTopicAndThemeIdOrderByStudiedOnDesc(String topic, UUID themeId);

    List<StudySessionEntity> findAllByOrderByStudiedOnDesc();

    List<StudySessionEntity> findAllByStudiedOnBetweenOrderByStudiedOnDesc(LocalDate startDate, LocalDate endDate);

    @Modifying
    @Query("UPDATE StudySessionEntity s SET s.themeId = null WHERE s.themeId = :themeId")
    void clearThemeFromSessions(@Param("themeId") UUID themeId);

    @Modifying
    @Query("UPDATE StudySessionEntity s SET s.topic = :toTopicCode WHERE s.themeId = :themeId")
    void moveThemeSessionsToTopic(@Param("themeId") UUID themeId, @Param("toTopicCode") String toTopicCode);

    @Modifying
    @Query("UPDATE StudySessionEntity s SET s.topic = :toTopicCode, s.themeId = null WHERE s.topic = :fromTopicCode")
    void moveSessionsToTopic(@Param("fromTopicCode") String fromTopicCode, @Param("toTopicCode") String toTopicCode);
}
