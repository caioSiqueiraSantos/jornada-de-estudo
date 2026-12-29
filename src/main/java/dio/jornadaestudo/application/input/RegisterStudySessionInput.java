package dio.jornadaestudo.application.input;

import org.springframework.ai.tool.annotation.ToolParam;

import java.time.LocalDate;
import java.util.UUID;

public record RegisterStudySessionInput(
        @ToolParam(description = "Código ou nome do tópico existente (ex.: JAVA, SPRING_AI, INGLES_TECNICO). Se nenhum tópico cadastrado combinar com o assunto, informe OTHER.") String topic,
        @ToolParam(description = "ID do tema específico dentro do tópico (opcional)", required = false) UUID themeId,
        @ToolParam(description = "Nome do tema específico dentro do tópico (opcional; se não existir, ignore ou deixe vazio)", required = false) String themeName,
        @ToolParam(description = "Resumo curto do que foi estudado") String description,
        @ToolParam(description = "Duração da sessão em minutos inteiros (converta horas para minutos)") int durationMinutes,
        @ToolParam(description = "Data do estudo no formato AAAA-MM-DD. Se não informada, será usada a data de hoje.", required = false) LocalDate studiedOn
) {
    public RegisterStudySessionInput(String topic, String description, int durationMinutes, LocalDate studiedOn) {
        this(topic, null, null, description, durationMinutes, studiedOn);
    }
}
