package dio.jornadaestudo.infrastructure.http.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateThemeRequest(
        @NotBlank(message = "O nome do tema é obrigatório.")
        @Size(max = 80, message = "O nome do tema deve ter no máximo 80 caracteres.") String name,
        @Size(max = 240, message = "A descrição deve ter no máximo 240 caracteres.") String description,
        String targetTopicCode
) {
}
