package dio.jornadaestudo.infrastructure.http.request;

import dio.jornadaestudo.application.input.RegisterStudySessionInput;
import dio.jornadaestudo.domain.StudyTopic;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

public record StudySessionRequest(
        @NotNull(message = "O tópico é obrigatório.") StudyTopic topic,
        @NotBlank(message = "A descrição é obrigatória.") String description,
        @Positive(message = "A duração deve ser maior que zero.")
        @Max(value = 1440, message = "A duração máxima é de 1440 minutos.") int durationMinutes,
        LocalDate studiedOn
) {
    public RegisterStudySessionInput toInput() {
        return new RegisterStudySessionInput(topic, description, durationMinutes, studiedOn);
    }
}
