package com.agrinex.coreservice.ai;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.io.IOException;

@Service
public class WhisperService {

    private final WebClient webClient;

    @Value("${whisper.api-key}")
    private String apiKey;

    @Value("${whisper.base-url}")
    private String baseUrl;

    @Value("${whisper.model}")
    private String model;

    public WhisperService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public String transcribe(byte[] audioBytes, String fileName)
            throws IOException {

        System.out.println("=================================");
        System.out.println("WHISPER REQUEST RECEIVED");
        System.out.println("File: " + fileName);
        System.out.println("Audio size: " + audioBytes.length + " bytes");
        System.out.println("Model: " + model);
        System.out.println("Base URL: " + baseUrl);
        System.out.println("API key present: " +
                (apiKey != null && !apiKey.isBlank()));
        System.out.println("=================================");

        MultiValueMap<String, Object> body =
                new LinkedMultiValueMap<>();

        body.add(
                "file",
                new org.springframework.core.io.ByteArrayResource(audioBytes) {

                    @Override
                    public String getFilename() {
                        return fileName;
                    }
                }
        );

        body.add("model", model);

        String response = webClient
                .post()
                .uri(baseUrl + "/audio/transcriptions")
                .header("Authorization", "Bearer " + apiKey)
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(body))
                .retrieve()
                .bodyToMono(String.class)
                .block();

        System.out.println("=================================");
        System.out.println("WHISPER RESPONSE:");
        System.out.println(response);
        System.out.println("=================================");

        return response;
    }
}