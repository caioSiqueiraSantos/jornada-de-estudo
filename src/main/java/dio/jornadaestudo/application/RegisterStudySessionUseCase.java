package dio.jornadaestudo.application;

import dio.jornadaestudo.application.input.RegisterStudySessionInput;
import dio.jornadaestudo.application.output.StudySessionOutput;
import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionRepository;
import dio.jornadaestudo.domain.StudyTheme;
import dio.jornadaestudo.domain.StudyThemeRepository;
import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
public class RegisterStudySessionUseCase {

    private final StudySessionRepository sessionRepository;
    private final StudyTopicRepository topicRepository;
    private final StudyThemeRepository themeRepository;

    public RegisterStudySessionUseCase(StudySessionRepository sessionRepository,
                                       StudyTopicRepository topicRepository,
                                       StudyThemeRepository themeRepository) {
        this.sessionRepository = sessionRepository;
        this.topicRepository = topicRepository;
        this.themeRepository = themeRepository;
    }

    @Tool(
            name = "register-study-session",
            description = "Registra uma nova sessão de estudo com tópico, tema específico opcional, descrição, duração em minutos e data (AAAA-MM-DD ou expressão em português como 'ontem', 'anteontem', 'segunda'). Se a data não for informada, usa hoje. Se o tópico não combinar com nenhum cadastrado, salva em OTHER."
    )
    public StudySessionOutput registerByTool(
            @ToolParam(description = "Código ou nome do tópico existente (ex.: JAVA, SPRING_AI). Use OTHER se nenhum combinar.") String topic,
            @ToolParam(description = "Nome do tema específico dentro do tópico (opcional)", required = false) String themeName,
            @ToolParam(description = "Resumo curto do que foi estudado") String description,
            @ToolParam(description = "Duração da sessão em minutos inteiros (converta horas para minutos)") int durationMinutes,
            @ToolParam(description = "Data do estudo (ex.: 2026-12-28, 'ontem', 'anteontem', '25/12/2026'). Se não mencionada, deixe vazio para usar hoje.", required = false) String studiedOn) {
        LocalDate resolvedDate = StudyDateParser.parseOrToday(studiedOn, LocalDate.now());
        log.info("Registrando sessão via IA — tópico: {}, tema: {}, data recebida: '{}' -> resolvida: {}",
                topic, themeName, studiedOn, resolvedDate);
        return execute(new RegisterStudySessionInput(
                topic,
                null,
                themeName,
                description,
                durationMinutes,
                resolvedDate
        ));
    }

    public StudySessionOutput execute(RegisterStudySessionInput input) {
        String resolvedTopicCode = resolveTopicCodeOrFallback(input.topic());
        StudyTheme resolvedTheme = resolveTheme(resolvedTopicCode, input.themeId(), input.themeName());

        var session = StudySession.create(
                resolvedTopicCode,
                resolvedTheme != null ? resolvedTheme.getId() : null,
                input.description(),
                input.durationMinutes(),
                input.studiedOn()
        );
        var saved = sessionRepository.save(session);
        return StudySessionOutput.from(saved, resolvedTheme != null ? resolvedTheme.getName() : null);
    }

    private String resolveTopicCodeOrFallback(String requestedTopic) {
        if (requestedTopic == null || requestedTopic.isBlank()) {
            return StudyTopic.OTHER_CODE;
        }
        String normalized = StudyTopic.normalizeCode(requestedTopic);
        if (topicRepository.existsByCode(normalized)) {
            return normalized;
        }

        List<StudyTopic> allTopics = topicRepository.findAll();
        String trimmed = requestedTopic.trim();
        for (StudyTopic topic : allTopics) {
            if (topic.getName().equalsIgnoreCase(trimmed)
                    || StudyTopic.normalizeCode(topic.getName()).equals(normalized)) {
                return topic.getCode();
            }
        }

        log.info("Tópico '{}' não encontrado no catálogo; classificando sessão em '{}'.", requestedTopic, StudyTopic.OTHER_CODE);
        return StudyTopic.OTHER_CODE;
    }

    private StudyTheme resolveTheme(String topicCode, UUID themeId, String themeName) {
        if (themeId != null) {
            var found = themeRepository.findById(themeId);
            if (found.isPresent() && found.get().getTopicCode().equals(topicCode)) {
                return found.get();
            }
            return null;
        }
        if (themeName != null && !themeName.isBlank()) {
            String trimmed = themeName.trim();
            String slug = StudyTopic.normalizeCode(trimmed);
            return themeRepository.findAllByTopicCode(topicCode).stream()
                    .filter(t -> t.getName().equalsIgnoreCase(trimmed)
                            || StudyTopic.normalizeCode(t.getName()).equals(slug))
                    .findFirst()
                    .orElse(null);
        }
        return null;
    }
}
