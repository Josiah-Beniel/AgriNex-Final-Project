package com.agrinex.coreservice.config;

import org.springframework.cache.CacheManager;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class CacheConfig {

    /**
     * Simple in-memory cache for weather lookups (per district) to avoid hammering
     * the external weather API — swap for Redis in production if scaling out.
     */
    @Bean
    public CacheManager cacheManager() {
        return new ConcurrentMapCacheManager("weatherByDistrict", "geocodeByRegion");
    }
}
