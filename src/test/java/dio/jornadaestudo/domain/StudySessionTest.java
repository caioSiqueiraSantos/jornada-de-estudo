package dio.jornadaestudo.domain;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class StudySessionTest {

    @Test
    void shouldCreateValidStudySessionWithTrimmedDescriptionAndDefaultDate() {
        var themeId = UUID.randomUUID();
        var session = StudySession.create("SPRING_AI", themeId, "  Tool Calling com Gemini  ", 45, null);

        assertThat(session.getId()).isNotNull();
        assertThat(session.getTopic()).isEqualTo("SPRING_AI");
        assertThat(session.getThemeId()).isEqualTo(themeId);
        assertThat(session.getDescription()).isEqualTo("Tool Calling com Gemini");
        assertThat(session.getDurationMinutes()).isEqualTo(45);
        assertThat(session.getStudiedOn()).isEqualTo(LocalDate.now());
    }

    @Test
    void shouldNormalizeCustomTopicSlugAndReassignSession() {
        var customTopic = StudyTopic.create("Inglês Técnico", "Leitura e conversação", "#2563eb");
        assertThat(customTopic.getCode()).isEqualTo("INGLES_TECNICO");

        var newThemeId = UUID.randomUUID();
        var session = StudySession.create(StudyTopic.OTHER_CODE, "Listening podcast", 30, LocalDate.now());
        var reassigned = session.reassign(customTopic.getCode(), newThemeId);

        assertThat(reassigned.getId()).isEqualTo(session.getId());
        assertThat(reassigned.getTopic()).isEqualTo("INGLES_TECNICO");
        assertThat(reassigned.getThemeId()).isEqualTo(newThemeId);
        assertThat(reassigned.getDescription()).isEqualTo("Listening podcast");
    }

    @Test
    void shouldRejectBlankTopic() {
        assertThatThrownBy(() -> StudySession.create("   ", "Estudo", 30, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("tópico");
    }

    @Test
    void shouldRejectBlankDescription() {
        assertThatThrownBy(() -> StudySession.create("JAVA", "   ", 30, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("descrição");
    }

    @Test
    void shouldRejectZeroOrNegativeDuration() {
        assertThatThrownBy(() -> StudySession.create("JAVA", "Streams API", 0, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("duração");

        assertThatThrownBy(() -> StudySession.create("JAVA", "Streams API", -15, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("duração");
    }

    @Test
    void shouldRejectDurationAboveOneDay() {
        assertThatThrownBy(() -> StudySession.create("DATABASE", "Índices MySQL", 1441, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("1440");
    }

    @Test
    void shouldRejectFutureDate() {
        assertThatThrownBy(() -> StudySession.create(
                "SPRING_BOOT",
                "Spring Security",
                60,
                LocalDate.now().plusDays(1)
        ))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("futuro");
    }
}
