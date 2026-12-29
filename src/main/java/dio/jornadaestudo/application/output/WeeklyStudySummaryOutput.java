package dio.jornadaestudo.application.output;

import java.time.LocalDate;
import java.util.Map;

public record WeeklyStudySummaryOutput(
        LocalDate weekStart,
        LocalDate weekEnd,
        int totalMinutes,
        double totalHours,
        int totalSessions,
        Map<String, Integer> minutesByTopic,
        String leastStudiedTopic
) {
}
