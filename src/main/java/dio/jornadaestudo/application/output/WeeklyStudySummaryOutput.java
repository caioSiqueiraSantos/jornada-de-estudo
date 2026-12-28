package dio.jornadaestudo.application.output;

import dio.jornadaestudo.domain.StudyTopic;

import java.time.LocalDate;
import java.util.Map;

public record WeeklyStudySummaryOutput(
        LocalDate weekStart,
        LocalDate weekEnd,
        int totalMinutes,
        double totalHours,
        int totalSessions,
        Map<StudyTopic, Integer> minutesByTopic,
        StudyTopic leastStudiedTopic
) {
}
