package dio.jornadaestudo.infrastructure.persistence.entity;

import dio.jornadaestudo.domain.StudySession;
import dio.jornadaestudo.domain.StudySessionId;
import dio.jornadaestudo.domain.StudyTopic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "study_sessions")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class StudySessionEntity {

    @Id
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StudyTopic topic;

    @Column(nullable = false, length = 500)
    private String description;

    @Column(name = "duration_minutes", nullable = false)
    private int durationMinutes;

    @Column(name = "studied_on", nullable = false)
    private LocalDate studiedOn;

    public static StudySessionEntity from(StudySession session) {
        return new StudySessionEntity(
                session.getId().value(),
                session.getTopic(),
                session.getDescription(),
                session.getDurationMinutes(),
                session.getStudiedOn()
        );
    }

    public StudySession toDomain() {
        return new StudySession(
                new StudySessionId(this.id),
                this.topic,
                this.description,
                this.durationMinutes,
                this.studiedOn
        );
    }
}
