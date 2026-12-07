package com.agrinex.coreservice.risk.agrio;

import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.risk.agrio.dto.AgrioDiagnosisResponse;
import com.agrinex.coreservice.risk.agrio.dto.AgrioRiskResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

import static org.springframework.http.HttpStatus.BAD_GATEWAY;
import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
@RequiredArgsConstructor
public class AgrioRiskService {

    private final WebClient.Builder webClientBuilder;
    private final FarmService farmService;
    private final ObjectMapper objectMapper;

    @Value("${agrio.api-key:}")
    private String apiKey;

    @Value("${agrio.base-url:https://agrio-api-gateway-6it0wqn1.uc.gateway.dev/v1}")
    private String baseUrl;

    /**
     * Calls Agrio Disease Risk API using the logged-in farmer's
     * primary farm crop and GPS coordinates.
     */
    public AgrioRiskResponse getDiseaseRisk(Long userId, String language) {

        validateConfiguration();

        Farm farm = farmService.getPrimaryFarm(userId);

        if (farm == null) {
            throw new ResponseStatusException(
                    NOT_FOUND,
                    "No primary farm found for the logged-in farmer."
            );
        }

        if (farm.getPrimaryCrop() == null || farm.getPrimaryCrop().isBlank()) {
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Primary crop is not configured for this farm."
            );
        }

        if (farm.getLatitude() == null || farm.getLongitude() == null) {
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Farm latitude and longitude are required for Agrio risk analysis."
            );
        }

        String lang = normalizeLanguage(language);

        Map<String, Object> location = new HashMap<>();
        location.put("lat", farm.getLatitude());
        location.put("lon", farm.getLongitude());

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("crop", farm.getPrimaryCrop());
        requestBody.put("location", location);
        requestBody.put("lang", lang);

        try {

            WebClient client = buildClient();

            JsonNode response = client
                    .post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/disease-risk")
                            .queryParam("key", apiKey)
                            .build())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();

            if (response == null || response.isNull()) {
                throw new ResponseStatusException(
                        BAD_GATEWAY,
                        "Agrio returned an empty disease-risk response."
                );
            }

            return objectMapper.treeToValue(
                    response,
                    AgrioRiskResponse.class
            );

        } catch (ResponseStatusException ex) {
            throw ex;

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Agrio disease-risk request failed: " + safeMessage(ex),
                    ex
            );
        }
    }

    /**
     * Sends a crop/leaf image to Agrio Diagnose API.
     *
     * Agrio accepts JPEG/PNG images up to 32 MB.
     */
    public AgrioDiagnosisResponse diagnoseImage(
            Long userId,
            byte[] imageBytes,
            String originalFilename,
            String cropHint
    ) {

        validateConfiguration();

        if (imageBytes == null || imageBytes.length == 0) {
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Image file is empty."
            );
        }

        if (imageBytes.length > 32 * 1024 * 1024) {
            throw new ResponseStatusException(
                    BAD_REQUEST,
                    "Image size must not exceed 32 MB."
            );
        }

        Farm farm = farmService.getPrimaryFarm(userId);

        if (farm == null) {
            throw new ResponseStatusException(
                    NOT_FOUND,
                    "No primary farm found for the logged-in farmer."
            );
        }

        String filename = normalizeFilename(originalFilename);

        MultipartBodyBuilder builder = new MultipartBodyBuilder();

        ByteArrayResource imageResource = new ByteArrayResource(imageBytes) {
            @Override
            public String getFilename() {
                return filename;
            }
        };

        builder.part("file", imageResource)
                .contentType(MediaType.APPLICATION_OCTET_STREAM);

        /*
         * Agrio allows an optional JSON payload containing the crop hint.
         *
         * Priority:
         * 1. Crop supplied by the frontend
         * 2. Farmer's primary crop
         */
        String selectedCrop = null;

        if (cropHint != null && !cropHint.isBlank()) {
            selectedCrop = cropHint.trim();
        } else if (
                farm.getPrimaryCrop() != null
                        && !farm.getPrimaryCrop().isBlank()
        ) {
            selectedCrop = farm.getPrimaryCrop().trim();
        }

        if (selectedCrop != null && !selectedCrop.isBlank()) {

            Map<String, String> payload = new HashMap<>();
            payload.put("crop", selectedCrop);

            try {

                String payloadJson =
                        objectMapper.writeValueAsString(payload);

                HttpEntity<String> payloadPart =
                        new HttpEntity<>(
                                payloadJson,
                                createJsonHeaders()
                        );

                builder.part("payload", payloadPart);

            } catch (Exception ex) {

                throw new ResponseStatusException(
                        BAD_REQUEST,
                        "Unable to create Agrio diagnosis payload.",
                        ex
                );
            }
        }

        try {

            WebClient client = buildClient();

            JsonNode response = client
                    .post()
                    .uri(uriBuilder -> uriBuilder
                            .path("/diagnose")
                            .queryParam("key", apiKey)
                            .build())
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .bodyValue(builder.build())
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();

            if (response == null || response.isNull()) {
                throw new ResponseStatusException(
                        BAD_GATEWAY,
                        "Agrio returned an empty diagnosis response."
                );
            }

            return objectMapper.treeToValue(
                    response,
                    AgrioDiagnosisResponse.class
            );

        } catch (ResponseStatusException ex) {
            throw ex;

        } catch (Exception ex) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Agrio image diagnosis request failed: "
                            + safeMessage(ex),
                    ex
            );
        }
    }

    /**
     * Creates a WebClient configured with Agrio's base URL.
     *
     * The base URL already contains /v1.
     */
    private WebClient buildClient() {

        String normalizedBaseUrl = normalizeBaseUrl();

        return webClientBuilder
                .baseUrl(normalizedBaseUrl)
                .build();
    }

    /**
     * Validates that Agrio configuration exists.
     */
    private void validateConfiguration() {

        if (apiKey == null || apiKey.isBlank()) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Agrio API key is not configured. "
                            + "Set AGRIO_API_KEY in the Core Service environment."
            );
        }

        if (baseUrl == null || baseUrl.isBlank()) {

            throw new ResponseStatusException(
                    BAD_GATEWAY,
                    "Agrio API base URL is not configured."
            );
        }
    }

    /**
     * Normalizes the Agrio base URL.
     *
     * Expected:
     * https://agrio-api-gateway-6it0wqn1.uc.gateway.dev/v1
     */
    private String normalizeBaseUrl() {

        String value = baseUrl.trim();

        while (value.endsWith("/")) {
            value = value.substring(0, value.length() - 1);
        }

        if (!value.endsWith("/v1")) {
            value = value + "/v1";
        }

        return value;
    }

    /**
     * Agrio expects a language value.
     */
    private String normalizeLanguage(String language) {

        if (language == null || language.isBlank()) {
            return "en";
        }

        return language.trim();
    }

    /**
     * Gives Agrio a valid filename for multipart upload.
     */
    private String normalizeFilename(String filename) {

        if (filename == null || filename.isBlank()) {
            return "crop-image.jpg";
        }

        return filename;
    }

    /**
     * Creates headers for the JSON multipart part.
     */
    private org.springframework.http.HttpHeaders createJsonHeaders() {

        org.springframework.http.HttpHeaders headers =
                new org.springframework.http.HttpHeaders();

        headers.setContentType(MediaType.APPLICATION_JSON);

        return headers;
    }

    /**
     * Prevents null/empty exception messages from reaching the API response.
     */
    private String safeMessage(Exception ex) {

        if (ex.getMessage() == null || ex.getMessage().isBlank()) {
            return ex.getClass().getSimpleName();
        }

        return ex.getMessage();
    }
}