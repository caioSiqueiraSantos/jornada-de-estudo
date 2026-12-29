package dio.jornadaestudo.infrastructure.http.response;

import dio.jornadaestudo.application.output.WeeklyStudySummaryOutput;

import java.time.LocalDate;
import java.util.Map;

public record WeeklyStudySummaryResponse(
        LocalDate weekStart,
        LocalDate weekEnd,
        int totalMinutes,
        double totalHours,
        int totalSessions,
        Map<String, Integer> minutesByTopic,
        String leastStudiedTopic
) {
    public static WeeklyStudySummaryResponse from(WeeklyStudySummaryOutput output) {
        return new WeeklyStudySummaryResponse(
                output.weekStart(),
                output.weekEnd(),
                output.totalMinutes(),
                output.totalHours(),
                output.totalSessions(),
                output.minutesByTopic(),
                output.leastStudiedTopic()
        );
    }
}
