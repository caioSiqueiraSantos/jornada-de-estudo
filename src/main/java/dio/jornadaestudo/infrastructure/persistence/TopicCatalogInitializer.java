package dio.jornadaestudo.infrastructure.persistence;

import dio.jornadaestudo.domain.StudyTopic;
import dio.jornadaestudo.domain.StudyTopicRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Slf4j
@Component
public class TopicCatalogInitializer implements ApplicationRunner {

    private final StudyTopicRepository topicRepository;
    private final JdbcTemplate jdbcTemplate;

    public TopicCatalogInitializer(StudyTopicRepository topicRepository, JdbcTemplate jdbcTemplate) {
        this.topicRepository = topicRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public void run(ApplicationArguments args) {
        ensureTopicColumnIsVarchar();
        seedDefaultTopics();
    }

    private void ensureTopicColumnIsVarchar() {
        try {
            var dataType = jdbcTemplate.query(
                    """
                    SELECT DATA_TYPE
                    FROM information_schema.columns
                    WHERE table_schema = DATABASE()
                      AND table_name = 'study_sessions'
                      AND column_name = 'topic'
                    """,
                    rs -> rs.next() ? rs.getString(1) : null
            );
            if ("enum".equalsIgnoreCase(dataType)) {
                log.info("Convertendo coluna study_sessions.topic de ENUM para VARCHAR(60)...");
                jdbcTemplate.execute("ALTER TABLE study_sessions MODIFY COLUMN topic VARCHAR(60) NOT NULL");
            }
        } catch (Exception ex) {
            log.warn("Não foi possível verificar/ajustar o tipo da coluna study_sessions.topic: {}", ex.getMessage());
        }
    }

    private void seedDefaultTopics() {
        for (StudyTopic topic : StudyTopic.defaultTopics()) {
            if (!topicRepository.existsByCode(topic.getCode())) {
                topicRepository.save(topic);
                log.info("Tópico padrão registrado: {} ({})", topic.getName(), topic.getCode());
            }
        }
    }
}
