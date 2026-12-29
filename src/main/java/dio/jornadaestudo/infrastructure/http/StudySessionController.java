package dio.jornadaestudo.infrastructure.http;

import dio.jornadaestudo.application.GetWeeklyStudySummaryUseCase;
import dio.jornadaestudo.application.ListStudySessionsByTopicUseCase;
import dio.jornadaestudo.application.ListTopicsUseCase;
import dio.jornadaestudo.application.ReassignStudySessionUseCase;
import dio.jornadaestudo.application.RegisterStudySessionUseCase;
import dio.jornadaestudo.application.StudyDateParser;
import dio.jornadaestudo.infrastructure.http.request.ReassignStudySessionRequest;
import dio.jornadaestudo.infrastructure.http.request.StudySessionRequest;
import dio.jornadaestudo.infrastructure.http.response.StudySessionResponse;
import dio.jornadaestudo.infrastructure.http.response.WeeklyStudySummaryResponse;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.audio.transcription.TranscriptionModel;
import org.springframework.ai.audio.tts.TextToSpeechModel;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Slf4j
@RestController
@RequestMapping("/sessions")
public class StudySessionController {

    private final RegisterStudySessionUseCase registerStudySessionUseCase;
    private final ListStudySessionsByTopicUseCase listStudySessionsByTopicUseCase;
    private final GetWeeklyStudySummaryUseCase getWeeklyStudySummaryUseCase;
    private final ReassignStudySessionUseCase reassignStudySessionUseCase;
    private final ListTopicsUseCase listTopicsUseCase;

    private final TranscriptionModel transcriptionModel;
    private final ChatClient chatClient;
    private final TextToSpeechModel textToSpeechModel;
    private final PromptTemplate systemPromptTemplate;

    public StudySessionController(RegisterStudySessionUseCase registerStudySessionUseCase,
                                  ListStudySessionsByTopicUseCase listStudySessionsByTopicUseCase,
                                  GetWeeklyStudySummaryUseCase getWeeklyStudySummaryUseCase,
                                  ReassignStudySessionUseCase reassignStudySessionUseCase,
                                  ListTopicsUseCase listTopicsUseCase,
                                  TranscriptionModel transcriptionModel,
                                  @Value("classpath:prompts/system-message.st") Resource systemPrompt,
                                  ChatClient.Builder chatClientBuilder,
                                  TextToSpeechModel textToSpeechModel) throws IOException {
        this.registerStudySessionUseCase = registerStudySessionUseCase;
        this.listStudySessionsByTopicUseCase = listStudySessionsByTopicUseCase;
        this.getWeeklyStudySummaryUseCase = getWeeklyStudySummaryUseCase;
        this.reassignStudySessionUseCase = reassignStudySessionUseCase;
        this.listTopicsUseCase = listTopicsUseCase;
        this.transcriptionModel = transcriptionModel;
        this.textToSpeechModel = textToSpeechModel;
        this.systemPromptTemplate = new PromptTemplate(systemPrompt.getContentAsString(StandardCharsets.UTF_8));
        this.chatClient = chatClientBuilder
                .defaultTools(
                        registerStudySessionUseCase,
                        listStudySessionsByTopicUseCase,
                        getWeeklyStudySummaryUseCase,
                        listTopicsUseCase,
                        reassignStudySessionUseCase
                )
                .build();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudySessionResponse register(@Valid @RequestBody StudySessionRequest request) {
        var output = registerStudySessionUseCase.execute(request.toInput());
        return StudySessionResponse.from(output);
    }

    @GetMapping
    public List<StudySessionResponse> list(
            @RequestParam(required = false) String topic,
            @RequestParam(required = false) UUID themeId) {
        return listStudySessionsByTopicUseCase.execute(topic, themeId).stream()
                .map(StudySessionResponse::from)
                .toList();
    }

    @PatchMapping("/{id}/classification")
    public StudySessionResponse reassign(
            @PathVariable UUID id,
            @Valid @RequestBody ReassignStudySessionRequest request) {
        var output = reassignStudySessionUseCase.execute(id, request.topic(), request.themeId());
        return StudySessionResponse.from(output);
    }

    @GetMapping("/summary/weekly")
    public WeeklyStudySummaryResponse weeklySummary(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate referenceDate) {
        var summary = getWeeklyStudySummaryUseCase.execute(referenceDate);
        return WeeklyStudySummaryResponse.from(summary);
    }

    @PostMapping(value = "/ai", consumes = MediaType.MULTIPART_FORM_DATA_VALUE, produces = "audio/wav")
    public ResponseEntity<Resource> processVoiceCommand(@RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Envie um arquivo de áudio válido no campo 'file'.");
        }

        var transcribedText = transcriptionModel.transcribe(file.getResource());
        log.info("Comando de voz transcrito: {}", transcribedText);

        var today = LocalDate.now();
        var topicsCatalog = listTopicsUseCase.formatCatalogForPrompt();
        var recentCalendar = StudyDateParser.formatRecentCalendarForPrompt(today, 14);
        var systemMessage = systemPromptTemplate.render(Map.of(
                "today", today.toString(),
                "todayWeekday", StudyDateParser.weekdayName(today),
                "recentCalendar", recentCalendar,
                "topicsCatalog", topicsCatalog
        ));
        var assistantResponse = chatClient.prompt()
                .system(systemMessage)
                .user(transcribedText)
                .call()
                .content();
        log.info("Resposta do assistente: {}", assistantResponse);

        byte[] audio = textToSpeechModel.call(assistantResponse);
        var resource = new ByteArrayResource(audio);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename("resposta.wav")
                                .build()
                                .toString())
                .body(resource);
    }
}
