package dio.jornadaestudo.application;

import dio.jornadaestudo.application.output.WeeklyStudySummaryOutput;
import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTopic;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.Map;

@Service
public class GetWeeklyStudySummaryUseCase {

    private final StudySessionRepository repository;

    public GetWeeklyStudySummaryUseCase(StudySessionRepository repository) {
        this.repository = repository;
    }

    @Tool(name = "get-weekly-study-summary", description = "Calcula o resumo semanal de estudos dos últimos 7 dias: total de minutos, horas, sessões, distribuição por tópico e qual tópico recebeu menos tempo")
    public WeeklyStudySummaryOutput execute() {
        return execute(LocalDate.now());
    }

    public WeeklyStudySummaryOutput execute(LocalDate referenceDate) {
        var endDate = referenceDate != null ? referenceDate : LocalDate.now();
        var startDate = endDate.minusDays(6);

        var sessions = repository.findAllByStudiedOnBetween(startDate, endDate);

        Map<StudyTopic, Integer> minutesByTopic = new EnumMap<>(StudyTopic.class);
        int totalMinutes = 0;

        for (StudySession session : sessions) {
            totalMinutes += session.getDurationMinutes();
            minutesByTopic.merge(session.getTopic(), session.getDurationMinutes(), Integer::sum);
        }

        double totalHours = BigDecimal.valueOf(totalMinutes)
                .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP)
                .doubleValue();

        StudyTopic leastStudiedTopic = minutesByTopic.entrySet().stream()
                .min(Comparator.comparingInt(Map.Entry::getValue))
                .map(Map.Entry::getKey)
                .orElse(null);

        return new WeeklyStudySummaryOutput(
                startDate,
                endDate,
                totalMinutes,
                totalHours,
                sessions.size(),
                minutesByTopic,
                leastStudiedTopic
        );
    }
}
