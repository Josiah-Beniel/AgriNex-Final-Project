package com.agrinex.coreservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientConfig {

    /**
     * Generic WebClient.Builder — each external integration (AI, Weather) customizes
     * base URL / headers on top of this shared builder so connection settings stay consistent.
     */
    @Bean
    public WebClient.Builder webClientBuilder() {
        return WebClient.builder();
    }
}
