package com.agrinex.authservice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

@Configuration
public class RestTemplateConfig {

    /**
     * Used for minimal, best-effort service-to-service calls from Auth Service to
     * Core Service (e.g. creating a "welcome" notification after registration).
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
