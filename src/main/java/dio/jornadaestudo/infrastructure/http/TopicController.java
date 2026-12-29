package dio.jornadaestudo.infrastructure.http;

import dio.jornadaestudo.application.CreateThemeUseCase;
import dio.jornadaestudo.application.CreateTopicUseCase;
import dio.jornadaestudo.application.DeleteThemeUseCase;
import dio.jornadaestudo.application.DeleteTopicUseCase;
import dio.jornadaestudo.application.ListTopicsUseCase;
import dio.jornadaestudo.application.UpdateThemeUseCase;
import dio.jornadaestudo.infrastructure.http.request.CreateThemeRequest;
import dio.jornadaestudo.infrastructure.http.request.CreateTopicRequest;
import dio.jornadaestudo.infrastructure.http.request.UpdateThemeRequest;
import dio.jornadaestudo.infrastructure.http.response.StudyThemeResponse;
import dio.jornadaestudo.infrastructure.http.response.StudyTopicResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/topics")
public class TopicController {

    private final ListTopicsUseCase listTopicsUseCase;
    private final CreateTopicUseCase createTopicUseCase;
    private final DeleteTopicUseCase deleteTopicUseCase;
    private final CreateThemeUseCase createThemeUseCase;
    private final UpdateThemeUseCase updateThemeUseCase;
    private final DeleteThemeUseCase deleteThemeUseCase;

    public TopicController(ListTopicsUseCase listTopicsUseCase,
                           CreateTopicUseCase createTopicUseCase,
                           DeleteTopicUseCase deleteTopicUseCase,
                           CreateThemeUseCase createThemeUseCase,
                           UpdateThemeUseCase updateThemeUseCase,
                           DeleteThemeUseCase deleteThemeUseCase) {
        this.listTopicsUseCase = listTopicsUseCase;
        this.createTopicUseCase = createTopicUseCase;
        this.deleteTopicUseCase = deleteTopicUseCase;
        this.createThemeUseCase = createThemeUseCase;
        this.updateThemeUseCase = updateThemeUseCase;
        this.deleteThemeUseCase = deleteThemeUseCase;
    }

    @GetMapping
    public List<StudyTopicResponse> list() {
        return listTopicsUseCase.execute().stream()
                .map(StudyTopicResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudyTopicResponse create(@Valid @RequestBody CreateTopicRequest request) {
        return StudyTopicResponse.from(
                createTopicUseCase.execute(request.name(), request.description(), request.color())
        );
    }

    @DeleteMapping("/{code}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String code) {
        deleteTopicUseCase.execute(code);
    }

    @PostMapping("/{code}/themes")
    @ResponseStatus(HttpStatus.CREATED)
    public StudyThemeResponse addTheme(
            @PathVariable String code,
            @Valid @RequestBody CreateThemeRequest request) {
        return StudyThemeResponse.from(
                createThemeUseCase.execute(code, request.name(), request.description())
        );
    }

    @PatchMapping("/{code}/themes/{themeId}")
    public StudyThemeResponse updateTheme(
            @PathVariable String code,
            @PathVariable UUID themeId,
            @Valid @RequestBody UpdateThemeRequest request) {
        return StudyThemeResponse.from(
                updateThemeUseCase.execute(
                        code,
                        themeId,
                        request.targetTopicCode(),
                        request.name(),
                        request.description()
                )
        );
    }

    @DeleteMapping("/{code}/themes/{themeId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTheme(
            @PathVariable String code,
            @PathVariable UUID themeId) {
        deleteThemeUseCase.execute(code, themeId);
    }
}
