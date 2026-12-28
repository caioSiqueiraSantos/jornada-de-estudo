package dio.jornadaestudo.application;

import dio.jornadaestudo.application.input.RegisterStudySessionInput;
import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTopic;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class StudySessionUseCasesTest {

    private InMemoryStudySessionRepository repository;
    private RegisterStudySessionUseCase registerUseCase;
    private ListStudySessionsByTopicUseCase listUseCase;
    private GetWeeklyStudySummaryUseCase summaryUseCase;

    @BeforeEach
    void setUp() {
        repository = new InMemoryStudySessionRepository();
        registerUseCase = new RegisterStudySessionUseCase(repository);
        listUseCase = new ListStudySessionsByTopicUseCase(repository);
        summaryUseCase = new GetWeeklyStudySummaryUseCase(repository);
    }

    @Test
    void shouldRegisterAndListSessionsByTopicAndAll() {
        var today = LocalDate.now();
        var saved = registerUseCase.execute(new RegisterStudySessionInput(
                StudyTopic.SPRING_AI,
                "Prompting e Tool Calling",
                50,
                today
        ));
        registerUseCase.execute(new RegisterStudySessionInput(
                StudyTopic.DATABASE,
                "Consultas e índices no MySQL",
                40,
                today
        ));

        assertThat(saved.id()).isNotBlank();
        assertThat(listUseCase.execute(StudyTopic.SPRING_AI))
                .hasSize(1)
                .first()
                .satisfies(item -> {
                    assertThat(item.description()).isEqualTo("Prompting e Tool Calling");
                    assertThat(item.durationMinutes()).isEqualTo(50);
                });
        assertThat(listUseCase.execute(null)).hasSize(2);
    }

    @Test
    void shouldCalculateWeeklySummaryOnlyForLastSevenDays() {
        var refDate = LocalDate.now();
        registerUseCase.execute(new RegisterStudySessionInput(StudyTopic.SPRING_AI, "Gemini STT", 60, refDate));
        registerUseCase.execute(new RegisterStudySessionInput(StudyTopic.SPRING_AI, "Gemini TTS", 30, refDate.minusDays(2)));
        registerUseCase.execute(new RegisterStudySessionInput(StudyTopic.JAVA, "Records e Streams", 45, refDate.minusDays(6)));
        registerUseCase.execute(new RegisterStudySessionInput(StudyTopic.DEVOPS, "Docker antigo", 120, refDate.minusDays(7)));

        var summary = summaryUseCase.execute(refDate);

        assertThat(summary.weekStart()).isEqualTo(refDate.minusDays(6));
        assertThat(summary.weekEnd()).isEqualTo(refDate);
        assertThat(summary.totalMinutes()).isEqualTo(135);
        assertThat(summary.totalHours()).isEqualTo(2.25);
        assertThat(summary.totalSessions()).isEqualTo(3);
        assertThat(summary.minutesByTopic())
                .containsEntry(StudyTopic.SPRING_AI, 90)
                .containsEntry(StudyTopic.JAVA, 45)
                .doesNotContainKey(StudyTopic.DEVOPS);
        assertThat(summary.leastStudiedTopic()).isEqualTo(StudyTopic.JAVA);
    }

    @Test
    void shouldReturnEmptySummaryWhenNoSessionsExistInWeek() {
        var summary = summaryUseCase.execute(LocalDate.now());

        assertThat(summary.totalMinutes()).isZero();
        assertThat(summary.totalHours()).isZero();
        assertThat(summary.totalSessions()).isZero();
        assertThat(summary.minutesByTopic()).isEmpty();
        assertThat(summary.leastStudiedTopic()).isNull();
    }

    private static final class InMemoryStudySessionRepository implements StudySessionRepository {
        private final List<StudySession> sessions = new ArrayList<>();

        @Override
        public StudySession save(StudySession session) {
            sessions.add(session);
            return session;
        }

        @Override
        public List<StudySession> findAll() {
            return List.copyOf(sessions);
        }

        @Override
        public List<StudySession> findAllByTopic(StudyTopic topic) {
            return sessions.stream()
                    .filter(s -> s.getTopic() == topic)
                    .toList();
        }

        @Override
        public List<StudySession> findAllByStudiedOnBetween(LocalDate startDate, LocalDate endDate) {
            return sessions.stream()
                    .filter(s -> !s.getStudiedOn().isBefore(startDate) && !s.getStudiedOn().isAfter(endDate))
                    .toList();
        }
    }
}
