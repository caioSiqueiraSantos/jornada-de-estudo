package dio.jornadaestudo.domain;

import java.util.Objects;
import java.util.UUID;

public record StudySessionId(UUID value) {

    public StudySessionId {
        Objects.requireNonNull(value, "O ID da sessão de estudo não pode ser nulo.");
    }

    public static StudySessionId generate() {
        return new StudySessionId(UUID.randomUUID());
    }
}
