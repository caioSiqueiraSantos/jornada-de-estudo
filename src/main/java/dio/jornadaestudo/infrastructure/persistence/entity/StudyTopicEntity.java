package dio.jornadaestudo.infrastructure.persistence.entity;

import dio.jornadaestudo.domain.StudyTopic;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Entity
@Table(name = "study_topics")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class StudyTopicEntity {

    @Id
    @Column(nullable = false, length = 60)
    private String code;

    @Column(nullable = false, length = 80)
    private String name;

    @Column(nullable = false, length = 240)
    private String description;

    @Column(nullable = false, length = 7)
    private String color;

    @Column(name = "system_default", nullable = false)
    private boolean systemDefault;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    public static StudyTopicEntity from(StudyTopic topic) {
        return new StudyTopicEntity(
                topic.getCode(),
                topic.getName(),
                topic.getDescription(),
                topic.getColor(),
                topic.isSystemDefault(),
                topic.getCreatedAt()
        );
    }

    public StudyTopic toDomain() {
        return new StudyTopic(
                this.code,
                this.name,
                this.description,
                this.color,
                this.systemDefault,
                this.createdAt
        );
    }
}
