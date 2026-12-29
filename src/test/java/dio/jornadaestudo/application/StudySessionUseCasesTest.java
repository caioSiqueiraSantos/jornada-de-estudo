package dio.jornadaestudo.application;

import dio.jornadaestudo.application.input.RegisterStudySessionInput;
import dio.jornadaestudo.domain.DomainValidationException;
import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionId;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class StudySessionUseCasesTest {

    private InMemoryStudySessionRepository sessionRepository;
    private InMemoryStudyTopicRepository topicRepository;
    private InMemoryStudyThemeRepository themeRepository;

    private RegisterStudySessionUseCase registerUseCase;
    private ListStudySessionsByTopicUseCase listUseCase;
    private GetWeeklyStudySummaryUseCase summaryUseCase;
    private ReassignStudySessionUseCase reassignUseCase;
    private CreateTopicUseCase createTopicUseCase;
    private DeleteTopicUseCase deleteTopicUseCase;
    private CreateThemeUseCase createThemeUseCase;
    private UpdateThemeUseCase updateThemeUseCase;
    private DeleteThemeUseCase deleteThemeUseCase;
    private ListTopicsUseCase listTopicsUseCase;

    @BeforeEach
    void setUp() {
        sessionRepository = new InMemoryStudySessionRepository();
        topicRepository = new InMemoryStudyTopicRepository();
        themeRepository = new InMemoryStudyThemeRepository();

        StudyTopic.defaultTopics().forEach(topicRepository::save);

        registerUseCase = new RegisterStudySessionUseCase(sessionRepository, topicRepository, themeRepository);
        listUseCase = new ListStudySessionsByTopicUseCase(sessionRepository, themeRepository);
        summaryUseCase = new GetWeeklyStudySummaryUseCase(sessionRepository);
        reassignUseCase = new ReassignStudySessionUseCase(sessionRepository, topicRepository, themeRepository);
        createTopicUseCase = new CreateTopicUseCase(topicRepository);
        deleteTopicUseCase = new DeleteTopicUseCase(topicRepository, themeRepository, sessionRepository);
        createThemeUseCase = new CreateThemeUseCase(topicRepository, themeRepository);
        updateThemeUseCase = new UpdateThemeUseCase(topicRepository, themeRepository, sessionRepository);
        deleteThemeUseCase = new DeleteThemeUseCase(themeRepository, sessionRepository);
        listTopicsUseCase = new ListTopicsUseCase(topicRepository, themeRepository);
    }

    @Test
    void shouldRegisterAndListSessionsByTopicAndAll() {
        var today = LocalDate.now();
        var theme = createThemeUseCase.execute("SPRING_AI", "Tool Calling", "Chamada de funções");

        var saved = registerUseCase.execute(new RegisterStudySessionInput(
                "SPRING_AI",
                null,
                "Tool Calling",
                "Prompting e Tool Calling",
                50,
                today
        ));
        registerUseCase.execute(new RegisterStudySessionInput(
                "DATABASE",
                "Consultas e índices no MySQL",
                40,
                today
        ));

        assertThat(saved.id()).isNotBlank();
        assertThat(saved.themeId()).isEqualTo(theme.id());
        assertThat(saved.themeName()).isEqualTo("Tool Calling");

        assertThat(listUseCase.execute("SPRING_AI"))
                .hasSize(1)
                .first()
                .satisfies(item -> {
                    assertThat(item.description()).isEqualTo("Prompting e Tool Calling");
                    assertThat(item.durationMinutes()).isEqualTo(50);
                    assertThat(item.themeName()).isEqualTo("Tool Calling");
                });
        assertThat(listUseCase.execute(null)).hasSize(2);
    }

    @Test
    void shouldFallbackToOtherWhenTopicIsUnknownAndAllowReassignment() {
        var saved = registerUseCase.execute(new RegisterStudySessionInput(
                "ASTROFISICA",
                "Buracos negros",
                35,
                LocalDate.now()
        ));

        assertThat(saved.topic()).isEqualTo(StudyTopic.OTHER_CODE);
        assertThat(saved.themeId()).isNull();

        var customTopic = createTopicUseCase.execute("Ciência", "Estudos científicos", "#0284c7");
        var customTheme = createThemeUseCase.execute(customTopic.code(), "Astrofísica", "");

        var moved = reassignUseCase.execute(
                UUID.fromString(saved.id()),
                customTopic.code(),
                UUID.fromString(customTheme.id())
        );

        assertThat(moved.topic()).isEqualTo("CIENCIA");
        assertThat(moved.themeId()).isEqualTo(customTheme.id());
        assertThat(moved.themeName()).isEqualTo("Astrofísica");
        assertThat(listTopicsUseCase.formatCatalogForPrompt()).contains("CIENCIA (Ciência)").contains("Astrofísica");
    }

    @Test
    void shouldRejectReassigningThemeThatBelongsToAnotherTopic() {
        var javaTheme = createThemeUseCase.execute("JAVA", "Streams", "");
        var saved = registerUseCase.execute(new RegisterStudySessionInput(
                "DATABASE",
                "Modelagem",
                30,
                LocalDate.now()
        ));

        assertThatThrownBy(() -> reassignUseCase.execute(
                UUID.fromString(saved.id()),
                "DATABASE",
                UUID.fromString(javaTheme.id())
        ))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("não pertence");
    }

    @Test
    void shouldMoveSessionsToOtherWhenDeletingCustomTopicAndClearThemeWhenDeletingTheme() {
        var customTopic = createTopicUseCase.execute("Frontend", "React e CSS", "#2563eb");
        var customTheme = createThemeUseCase.execute(customTopic.code(), "Hooks", "");
        var saved = registerUseCase.execute(new RegisterStudySessionInput(
                customTopic.code(),
                UUID.fromString(customTheme.id()),
                null,
                "useEffect e useMemo",
                45,
                LocalDate.now()
        ));

        deleteThemeUseCase.execute(customTopic.code(), UUID.fromString(customTheme.id()));
        assertThat(listUseCase.execute(customTopic.code()).getFirst().themeId()).isNull();

        deleteTopicUseCase.execute(customTopic.code());
        assertThat(listUseCase.execute(StudyTopic.OTHER_CODE))
                .extracting(item -> item.id())
                .containsExactly(saved.id());

        assertThatThrownBy(() -> deleteTopicUseCase.execute(StudyTopic.OTHER_CODE))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("Outro");
    }

    @Test
    void shouldCalculateWeeklySummaryOnlyForLastSevenDays() {
        var refDate = LocalDate.now();
        registerUseCase.execute(new RegisterStudySessionInput("SPRING_AI", "Gemini STT", 60, refDate));
        registerUseCase.execute(new RegisterStudySessionInput("SPRING_AI", "Gemini TTS", 30, refDate.minusDays(2)));
        registerUseCase.execute(new RegisterStudySessionInput("JAVA", "Records e Streams", 45, refDate.minusDays(6)));
        registerUseCase.execute(new RegisterStudySessionInput("DEVOPS", "Docker antigo", 120, refDate.minusDays(7)));

        var summary = summaryUseCase.execute(refDate);

        assertThat(summary.weekStart()).isEqualTo(refDate.minusDays(6));
        assertThat(summary.weekEnd()).isEqualTo(refDate);
        assertThat(summary.totalMinutes()).isEqualTo(135);
        assertThat(summary.totalHours()).isEqualTo(2.25);
        assertThat(summary.totalSessions()).isEqualTo(3);
        assertThat(summary.minutesByTopic())
                .containsEntry("SPRING_AI", 90)
                .containsEntry("JAVA", 45)
                .doesNotContainKey("DEVOPS");
        assertThat(summary.leastStudiedTopic()).isEqualTo("JAVA");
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

    @Test
    void shouldUpdateThemeNameDescriptionAndMoveSessionsWhenChangingTopic() {
        var theme = createThemeUseCase.execute("JAVA", "Streams", "API inicial");
        var session = registerUseCase.execute(new RegisterStudySessionInput(
                "JAVA",
                UUID.fromString(theme.id()),
                null,
                "Filter e Map",
                40,
                LocalDate.now()
        ));

        var renamed = updateThemeUseCase.execute(
                "JAVA",
                UUID.fromString(theme.id()),
                "ARCHITECTURE",
                "Streams & Pipelines",
                "Processamento funcional"
        );

        assertThat(renamed.topicCode()).isEqualTo("ARCHITECTURE");
        assertThat(renamed.name()).isEqualTo("Streams & Pipelines");
        assertThat(renamed.description()).isEqualTo("Processamento funcional");
        assertThat(listUseCase.execute("ARCHITECTURE"))
                .extracting(item -> item.id())
                .containsExactly(session.id());
        assertThat(listUseCase.execute("ARCHITECTURE").getFirst().themeName())
                .isEqualTo("Streams & Pipelines");
    }

    @Test
    void shouldParseNaturalPortugueseDatesAndDefaultToToday() {
        var ref = LocalDate.of(2026, 12, 29); // terça-feira

        assertThat(StudyDateParser.parseOrToday(null, ref)).isEqualTo(ref);
        assertThat(StudyDateParser.parseOrToday("   ", ref)).isEqualTo(ref);
        assertThat(StudyDateParser.parseOrToday("hoje", ref)).isEqualTo(ref);
        assertThat(StudyDateParser.parseOrToday("ontem", ref)).isEqualTo(ref.minusDays(1));
        assertThat(StudyDateParser.parseOrToday("anteontem", ref)).isEqualTo(ref.minusDays(2));
        assertThat(StudyDateParser.parseOrToday("há 3 dias", ref)).isEqualTo(ref.minusDays(3));
        assertThat(StudyDateParser.parseOrToday("25/12/2026", ref)).isEqualTo(LocalDate.of(2026, 12, 25));
        assertThat(StudyDateParser.parseOrToday("2026-12-20", ref)).isEqualTo(LocalDate.of(2026, 12, 20));
        assertThat(StudyDateParser.parseOrToday("segunda", ref)).isEqualTo(LocalDate.of(2026, 12, 28));
        assertThat(StudyDateParser.parseOrToday("domingo", ref)).isEqualTo(LocalDate.of(2026, 12, 27));
        assertThat(StudyDateParser.formatRecentCalendarForPrompt(ref, 3))
                .contains("terça-feira, 2026-12-29 (hoje)")
                .contains("segunda-feira, 2026-12-28 (ontem)");
    }

    private static final class InMemoryStudySessionRepository implements StudySessionRepository {
        private final Map<UUID, StudySession> sessions = new LinkedHashMap<>();

        @Override
        public StudySession save(StudySession session) {
            sessions.put(session.getId().value(), session);
            return session;
        }

        @Override
        public Optional<StudySession> findById(StudySessionId id) {
            return Optional.ofNullable(sessions.get(id.value()));
        }

        @Override
        public List<StudySession> findAll() {
            return new ArrayList<>(sessions.values());
        }

        @Override
        public List<StudySession> findAllByTopic(String topicCode) {
            return sessions.values().stream()
                    .filter(s -> s.getTopic().equals(topicCode))
                    .toList();
        }

        @Override
        public List<StudySession> findAllByTopicAndThemeId(String topicCode, UUID themeId) {
            return sessions.values().stream()
                    .filter(s -> s.getTopic().equals(topicCode) && themeId.equals(s.getThemeId()))
                    .toList();
        }

        @Override
        public List<StudySession> findAllByStudiedOnBetween(LocalDate startDate, LocalDate endDate) {
            return sessions.values().stream()
                    .filter(s -> !s.getStudiedOn().isBefore(startDate) && !s.getStudiedOn().isAfter(endDate))
                    .toList();
        }

        @Override
        public void clearThemeFromSessions(UUID themeId) {
            sessions.replaceAll((id, s) -> themeId.equals(s.getThemeId()) ? s.reassign(s.getTopic(), null) : s);
        }

        @Override
        public void moveThemeSessionsToTopic(UUID themeId, String toTopicCode) {
            sessions.replaceAll((id, s) -> themeId.equals(s.getThemeId()) ? s.reassign(toTopicCode, themeId) : s);
        }

        @Override
        public void moveSessionsToTopic(String fromTopicCode, String toTopicCode) {
            sessions.replaceAll((id, s) -> s.getTopic().equals(fromTopicCode) ? s.reassign(toTopicCode, null) : s);
        }
    }

    private static final class InMemoryStudyTopicRepository implements StudyTopicRepository {
        private final Map<String, StudyTopic> topics = new LinkedHashMap<>();

        @Override
        public StudyTopic save(StudyTopic topic) {
            topics.put(topic.getCode(), topic);
            return topic;
        }

        @Override
        public List<StudyTopic> findAll() {
            return new ArrayList<>(topics.values());
        }

        @Override
        public Optional<StudyTopic> findByCode(String code) {
            return Optional.ofNullable(topics.get(StudyTopic.normalizeCode(code)));
        }

        @Override
        public boolean existsByCode(String code) {
            return topics.containsKey(StudyTopic.normalizeCode(code));
        }

        @Override
        public void deleteByCode(String code) {
            topics.remove(StudyTopic.normalizeCode(code));
        }
    }

    private static final class InMemoryStudyThemeRepository implements StudyThemeRepository {
        private final Map<UUID, StudyTheme> themes = new LinkedHashMap<>();

        @Override
        public StudyTheme save(StudyTheme theme) {
            themes.put(theme.getId(), theme);
            return theme;
        }

        @Override
        public List<StudyTheme> findAll() {
            return new ArrayList<>(themes.values());
        }

        @Override
        public List<StudyTheme> findAllByTopicCode(String topicCode) {
            String normalized = StudyTopic.normalizeCode(topicCode);
            return themes.values().stream()
                    .filter(t -> t.getTopicCode().equals(normalized))
                    .toList();
        }

        @Override
        public Optional<StudyTheme> findById(UUID id) {
            return Optional.ofNullable(themes.get(id));
        }

        @Override
        public boolean existsByTopicCodeAndNameIgnoreCase(String topicCode, String name) {
            String normalized = StudyTopic.normalizeCode(topicCode);
            return themes.values().stream()
                    .anyMatch(t -> t.getTopicCode().equals(normalized) && t.getName().equalsIgnoreCase(name));
        }

        @Override
        public void deleteById(UUID id) {
            themes.remove(id);
        }

        @Override
        public void deleteAllByTopicCode(String topicCode) {
            String normalized = StudyTopic.normalizeCode(topicCode);
            themes.entrySet().removeIf(entry -> entry.getValue().getTopicCode().equals(normalized));
        }
    }
}
