package dio.jornadaestudo.domain;

import java.time.LocalDate;
import java.util.List;

public interface StudySessionRepository {

    StudySession save(StudySession session);

    List<StudySession> findAll();

    List<StudySession> findAllByTopic(StudyTopic topic);

    List<StudySession> findAllByStudiedOnBetween(LocalDate startDate, LocalDate endDate);
}
