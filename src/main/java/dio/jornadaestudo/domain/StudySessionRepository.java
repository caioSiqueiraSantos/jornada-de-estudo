package dio.jornadaestudo.domain;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface StudySessionRepository {

    StudySession save(StudySession session);

    Optional<StudySession> findById(StudySessionId id);

    List<StudySession> findAll();

    List<StudySession> findAllByTopic(String topicCode);

    List<StudySession> findAllByTopicAndThemeId(String topicCode, UUID themeId);

    List<StudySession> findAllByStudiedOnBetween(LocalDate startDate, LocalDate endDate);

    void clearThemeFromSessions(UUID themeId);

    void moveThemeSessionsToTopic(UUID themeId, String toTopicCode);

    void moveSessionsToTopic(String fromTopicCode, String toTopicCode);
}
