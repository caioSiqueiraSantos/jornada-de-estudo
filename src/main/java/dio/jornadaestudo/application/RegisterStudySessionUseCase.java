package dio.jornadaestudo.application;

import dio.jornadaestudo.application.input.RegisterStudySessionInput;
import dio.jornadaestudo.application.output.StudySessionOutput;
import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionRepository;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.stereotype.Service;

@Service
public class RegisterStudySessionUseCase {

    private final StudySessionRepository repository;

    public RegisterStudySessionUseCase(StudySessionRepository repository) {
        this.repository = repository;
    }

    @Tool(name = "register-study-session", description = "Registra uma nova sessão de estudo técnico com tópico, descrição, duração em minutos e data")
    public StudySessionOutput execute(RegisterStudySessionInput input) {
        var session = StudySession.create(
                input.topic(),
                input.description(),
                input.durationMinutes(),
                input.studiedOn()
        );
        var saved = repository.save(session);
        return StudySessionOutput.from(saved);
    }
}
