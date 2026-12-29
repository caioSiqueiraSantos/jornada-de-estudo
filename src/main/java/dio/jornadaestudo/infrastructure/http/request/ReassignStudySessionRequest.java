package dio.jornadaestudo.infrastructure.http.request;

import jakarta.validation.constraints.NotBlank;

import java.util.UUID;

public record ReassignStudySessionRequest(
        @NotBlank(message = "O tópico de destino é obrigatório.") String topic,
        UUID themeId
) {
}
