package dio.jornadaestudo.application.input;

import dio.jornadaestudo.domain.StudyTopic;
import org.springframework.ai.tool.annotation.ToolParam;

import java.time.LocalDate;

public record RegisterStudySessionInput(
        @ToolParam(description = "Tópico técnico estudado") StudyTopic topic,
        @ToolParam(description = "Resumo curto do que foi estudado") String description,
        @ToolParam(description = "Duração da sessão em minutos inteiros (converta horas para minutos)") int durationMinutes,
        @ToolParam(description = "Data do estudo no formato AAAA-MM-DD. Se não informada, será usada a data de hoje.", required = false) LocalDate studiedOn
) {
}
