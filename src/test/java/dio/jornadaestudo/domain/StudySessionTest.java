package dio.jornadaestudo.domain;

import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class StudySessionTest {

    @Test
    void shouldCreateValidStudySessionWithTrimmedDescriptionAndDefaultDate() {
        var session = StudySession.create(StudyTopic.SPRING_AI, "  Tool Calling com Gemini  ", 45, null);

        assertThat(session.getId()).isNotNull();
        assertThat(session.getTopic()).isEqualTo(StudyTopic.SPRING_AI);
        assertThat(session.getDescription()).isEqualTo("Tool Calling com Gemini");
        assertThat(session.getDurationMinutes()).isEqualTo(45);
        assertThat(session.getStudiedOn()).isEqualTo(LocalDate.now());
    }

    @Test
    void shouldRejectNullTopic() {
        assertThatThrownBy(() -> StudySession.create(null, "Estudo", 30, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("tópico");
    }

    @Test
    void shouldRejectBlankDescription() {
        assertThatThrownBy(() -> StudySession.create(StudyTopic.JAVA, "   ", 30, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("descrição");
    }

    @Test
    void shouldRejectZeroOrNegativeDuration() {
        assertThatThrownBy(() -> StudySession.create(StudyTopic.JAVA, "Streams API", 0, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("duração");

        assertThatThrownBy(() -> StudySession.create(StudyTopic.JAVA, "Streams API", -15, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("duração");
    }

    @Test
    void shouldRejectDurationAboveOneDay() {
        assertThatThrownBy(() -> StudySession.create(StudyTopic.DATABASE, "Índices MySQL", 1441, LocalDate.now()))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("1440");
    }

    @Test
    void shouldRejectFutureDate() {
        assertThatThrownBy(() -> StudySession.create(
                StudyTopic.SPRING_BOOT,
                "Spring Security",
                60,
                LocalDate.now().plusDays(1)
        ))
                .isInstanceOf(DomainValidationException.class)
                .hasMessageContaining("futuro");
    }
}
