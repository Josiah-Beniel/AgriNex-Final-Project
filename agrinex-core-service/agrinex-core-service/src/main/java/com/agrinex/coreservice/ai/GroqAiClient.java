package com.agrinex.coreservice.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Slf4j
@Component
public class GroqAiClient {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    @Value("${groq.api-key}")
    private String apiKey;

    @Value("${groq.model}")
    private String model;

    @Value("${groq.base-url}")
    private String baseUrl;

    public GroqAiClient(ObjectMapper objectMapper) {

        this.objectMapper = objectMapper;

        this.restClient = RestClient.builder().build();
    }

    // =========================================================
    // CHECK CONFIGURATION
    // =========================================================

    public boolean isConfigured() {

        return apiKey != null
                && !apiKey.isBlank();
    }

    // =========================================================
    // GENERATE AI RESPONSE
    // =========================================================

    public String generate(String prompt) {

        log.info("========== GROQ AI REQUEST ==========");
        log.info("Groq model: {}", model);
        log.info(
                "Groq API key configured: {}",
                isConfigured()
        );

        if (!isConfigured()) {

            throw new IllegalStateException(
                    "GROQ_API_KEY is not configured"
            );
        }

        try {

            Map<String, Object> requestBody = Map.of(

                    "model",
                    model,

                    "messages",
                    new Object[]{

                            Map.of(
                                    "role",
                                    "user",

                                    "content",
                                    prompt
                            )
                    },

                    "temperature",
                    0.4,

                    "max_tokens",
                    500
            );

            log.info(
                    "Sending request to Groq model {}",
                    model
            );

            String response = restClient
                    .post()
                    .uri(
                            baseUrl
                                    + "/chat/completions"
                    )
                    .header(
                            HttpHeaders.AUTHORIZATION,
                            "Bearer " + apiKey
                    )
                    .header(
                            HttpHeaders.CONTENT_TYPE,
                            MediaType.APPLICATION_JSON_VALUE
                    )
                    .body(requestBody)
                    .retrieve()
                    .body(String.class);

            log.info(
                    "Groq response received successfully"
            );

            JsonNode root =
                    objectMapper.readTree(response);

            JsonNode content =
                    root.path("choices")
                            .path(0)
                            .path("message")
                            .path("content");

            if (content.isMissingNode()
                    || content.isNull()) {

                log.error(
                        "Invalid Groq response: {}",
                        response
                );

                throw new RuntimeException(
                        "Groq returned an invalid response"
                );
            }

            String answer = content.asText();

            log.info(
                    "Groq AI response: {}",
                    answer
            );

            return answer;

        } catch (Exception e) {

            log.error(
                    "Groq AI request failed: {}",
                    e.getMessage(),
                    e
            );

            throw new RuntimeException(
                    "Groq AI request failed: "
                            + e.getMessage(),
                    e
            );
        }
    }
}