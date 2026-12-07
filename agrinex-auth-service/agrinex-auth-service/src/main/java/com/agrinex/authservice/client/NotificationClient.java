package com.agrinex.authservice.client;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/**
 * Thin service-to-service client the Auth Service uses to ask the Core Service to create a
 * notification (e.g. the "Welcome to AgriNex AI" message on registration).
 * <p>
 * Notifications themselves are core-service business data (table owned/queried by the Core
 * Service), so instead of duplicating that whole module here, Auth Service makes a minimal,
 * best-effort internal HTTP call. Failures are logged and swallowed — a notification hiccup
 * must never break registration/login.
 * <p>
 * The call is authenticated with a shared internal API key (app.internal.api-key) instead of a
 * user JWT, since there is no end-user access token at this point in the flow.
 */
@Slf4j
@Component
public class NotificationClient {

    private final RestTemplate restTemplate;

    @Value("${app.core-service.base-url}")
    private String coreServiceBaseUrl;

    @Value("${app.internal.api-key}")
    private String internalApiKey;

    public NotificationClient(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }

    public void notifySystem(Long userId, String title, String message) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Content-Type", "application/json");
            headers.set("X-Internal-Api-Key", internalApiKey);

            Map<String, Object> body = Map.of(
                    "userId", userId,
                    "category", "SYSTEM",
                    "tone", "primary",
                    "title", title,
                    "message", message
            );

            restTemplate.postForEntity(
                    coreServiceBaseUrl + "/api/v1/internal/notifications",
                    new HttpEntity<>(body, headers),
                    Void.class
            );
        } catch (Exception e) {
            // Best-effort only — never let a notification failure break registration.
            log.warn("Could not deliver welcome notification via core-service: {}", e.getMessage());
        }
    }
}
