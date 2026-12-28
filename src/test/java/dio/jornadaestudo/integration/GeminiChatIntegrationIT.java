package dio.jornadaestudo.integration;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@EnabledIfEnvironmentVariable(named = "GEMINI_API_KEY", matches = ".+")
class GeminiChatIntegrationIT {

    @Autowired
    ChatClient.Builder chatClientBuilder;

    @Test
    void shouldRespondUsingGemini() {
        var response = chatClientBuilder.build()
                .prompt("Responda apenas com a palavra: OK")
                .call()
                .content();

        assertThat(response).containsIgnoringCase("OK");
    }
}
