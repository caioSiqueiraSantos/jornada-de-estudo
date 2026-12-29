package dio.jornadaestudo.infrastructure.persistence.entity;

import dio.jornadaestudo.domain.StudyTheme;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "study_themes")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class StudyThemeEntity {

    @Id
    private UUID id;

    @Column(name = "topic_code", nullable = false, length = 60)
    private String topicCode;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, length = 240)
    private String description;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public static StudyThemeEntity from(StudyTheme theme) {
        return new StudyThemeEntity(
                theme.getId(),
                theme.getTopicCode(),
                theme.getName(),
                theme.getDescription(),
                theme.getCreatedAt()
        );
    }

    public StudyTheme toDomain() {
        return new StudyTheme(
                this.id,
                this.topicCode,
                this.name,
                this.description,
                this.createdAt
        );
    }
}
