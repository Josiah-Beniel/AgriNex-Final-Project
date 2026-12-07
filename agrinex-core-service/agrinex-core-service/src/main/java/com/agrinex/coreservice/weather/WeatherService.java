package com.agrinex.coreservice.weather;

import com.agrinex.coreservice.notification.NotificationCategory;
import com.agrinex.coreservice.notification.NotificationService;
import com.agrinex.coreservice.weather.dto.WeatherResponse;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Integrates with OpenWeatherMap for the farm's region.
 *
 * Current responsibilities:
 * 1. Geocode the district/state.
 * 2. Fetch current weather.
 * 3. Fetch 5-day / 3-hour forecast.
 * 4. Build daily forecast information.
 * 5. Provide a test method for creating a weather notification.
 */
@Slf4j
@Service
public class WeatherService {

    private final WebClient webClient;
    private final NotificationService notificationService;

    @Value("${weather.openweathermap.api-key}")
    private String apiKey;

    @Value("${weather.openweathermap.base-url}")
    private String baseUrl;

    @Value("${weather.openweathermap.geo-url}")
    private String geoUrl;

    @Value("${weather.openweathermap.default-country}")
    private String defaultCountry;

    public WeatherService(
            WebClient.Builder builder,
            NotificationService notificationService
    ) {
        this.webClient = builder.build();
        this.notificationService = notificationService;
    }

    /**
     * Gets weather information for a district and state.
     */
    public WeatherResponse getWeatherForRegion(String district, String state) {

        try {
            double[] coords = geocode(district, state);

            return fetchWeather(
                    district,
                    coords[0],
                    coords[1]
            );

        } catch (Exception e) {
            log.error(
                    "WEATHER API FAILED for {} ({})",
                    district,
                    state,
                    e
            );

            throw e;
        }
    }

    /**
     * Converts district/state into latitude and longitude
     * using OpenWeatherMap's geocoding API.
     */
    private double[] geocode(String district, String state) {

        String query =
                district
                        + ","
                        + (state == null ? "" : state)
                        + ","
                        + defaultCountry;

        JsonNode result = webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .scheme("https")
                        .host(hostOf(geoUrl))
                        .path(pathOf(geoUrl))
                        .queryParam("q", query)
                        .queryParam("limit", 1)
                        .queryParam("appid", apiKey)
                        .build()
                )
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();

        if (
                result == null
                        || !result.isArray()
                        || result.isEmpty()
        ) {
            throw new IllegalStateException(
                    "No geocoding match for " + query
            );
        }

        JsonNode first = result.get(0);

        return new double[]{
                first.get("lat").asDouble(),
                first.get("lon").asDouble()
        };
    }

    /**
     * Fetches current weather and forecast from OpenWeatherMap.
     */
    private WeatherResponse fetchWeather(
            String locationName,
            double lat,
            double lon
    ) {

        // ===============================
        // CURRENT WEATHER
        // ===============================

        JsonNode current = webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .scheme("https")
                        .host(hostOf(baseUrl))
                        .path(pathOf(baseUrl) + "/weather")
                        .queryParam("lat", lat)
                        .queryParam("lon", lon)
                        .queryParam("units", "metric")
                        .queryParam("appid", apiKey)
                        .build()
                )
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();

        // ===============================
        // FORECAST
        // ===============================

        JsonNode forecastRoot = webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .scheme("https")
                        .host(hostOf(baseUrl))
                        .path(pathOf(baseUrl) + "/forecast")
                        .queryParam("lat", lat)
                        .queryParam("lon", lon)
                        .queryParam("units", "metric")
                        .queryParam("appid", apiKey)
                        .build()
                )
                .retrieve()
                .bodyToMono(JsonNode.class)
                .block();

        // ===============================
        // CURRENT WEATHER DATA
        // ===============================

        double temp = current
                .path("main")
                .path("temp")
                .asDouble();

        double feelsLike = current
                .path("main")
                .path("feels_like")
                .asDouble();

        log.info(
                "OPENWEATHER REAL TEMP: {}°C for {}",
                temp,
                locationName
        );

        String condition = current
                .path("weather")
                .get(0)
                .path("description")
                .asText("clear");

        int humidity = current
                .path("main")
                .path("humidity")
                .asInt();

        double wind = current
                .path("wind")
                .path("speed")
                .asDouble() * 3.6;

        // OpenWeather One Call UV requires a separate endpoint.
        // Keeping the existing regional default for now.
        double uv = 6.0;

        // ===============================
        // DAILY FORECAST
        // ===============================

        List<WeatherResponse.DailyForecast> daily =
                buildDailyForecast(forecastRoot);

        return new WeatherResponse(
                locationName,
                round1(temp),
                round1(feelsLike),
                condition,
                humidity,
                round1(wind),
                uv,
                daily
        );
    }

    /**
     * Converts OpenWeather's 3-hour forecast
     * into daily forecast summaries.
     */
    private List<WeatherResponse.DailyForecast> buildDailyForecast(
            JsonNode forecastRoot
    ) {

        List<WeatherResponse.DailyForecast> daily =
                new ArrayList<>();

        if (
                forecastRoot == null
                        || !forecastRoot.has("list")
        ) {
            return daily;
        }

        /*
         * Group forecast entries by date.
         */
        java.util.Map<String, List<JsonNode>> byDay =
                new java.util.LinkedHashMap<>();

        for (JsonNode item : forecastRoot.get("list")) {

            String dtTxt =
                    item.path("dt_txt").asText();

            String day =
                    dtTxt.split(" ")[0];

            byDay
                    .computeIfAbsent(
                            day,
                            k -> new ArrayList<>()
                    )
                    .add(item);
        }

        int count = 0;

        for (var entry : byDay.entrySet()) {

            if (count >= 7) {
                break;
            }

            List<JsonNode> items =
                    entry.getValue();

            // ===============================
            // MINIMUM TEMPERATURE
            // ===============================

            double min =
                    items.stream()
                            .mapToDouble(
                                    i -> i
                                            .path("main")
                                            .path("temp_min")
                                            .asDouble()
                            )
                            .min()
                            .orElse(0);

            // ===============================
            // MAXIMUM TEMPERATURE
            // ===============================

            double max =
                    items.stream()
                            .mapToDouble(
                                    i -> i
                                            .path("main")
                                            .path("temp_max")
                                            .asDouble()
                            )
                            .max()
                            .orElse(0);

            // ===============================
            // TOTAL RAIN
            // ===============================

            double rain =
                    items.stream()
                            .mapToDouble(
                                    i -> i
                                            .path("rain")
                                            .path("3h")
                                            .asDouble(0)
                            )
                            .sum();

            // ===============================
            // WEATHER CONDITION
            // ===============================

            String cond =
                    items
                            .get(
                                    Math.min(
                                            items.size() / 2,
                                            items.size() - 1
                                    )
                            )
                            .path("weather")
                            .get(0)
                            .path("main")
                            .asText("Clear");

            // ===============================
            // DATE
            // ===============================

            LocalDate date =
                    LocalDate.parse(entry.getKey());

            String label =
                    date.getDayOfWeek()
                            .getDisplayName(
                                    TextStyle.SHORT,
                                    Locale.ENGLISH
                            );

            daily.add(
                    new WeatherResponse.DailyForecast(
                            label,
                            round1(min),
                            round1(max),
                            cond,
                            round1(rain)
                    )
            );

            count++;
        }

        return daily;
    }

    // ============================================================
    // TEST WEATHER NOTIFICATION
    // ============================================================

    /**
     * TEST ONLY.
     *
     * Creates a weather notification for the currently
     * authenticated user.
     *
     * We are using this first to verify the complete
     * notification pipeline before implementing automatic
     * heavy-rain detection.
     */
    public void createHeavyRainTestNotification(Long userId) {

        log.info(
                "Creating heavy rain TEST notification for user {}",
                userId
        );

        notificationService.create(
                userId,
                NotificationCategory.WEATHER,
                "sky",
                "Heavy Rain Alert",
                "Heavy rain is expected in your area. Please postpone fertilizer application and avoid unnecessary irrigation."
        );

        log.info(
                "Heavy rain TEST notification created successfully for user {}",
                userId
        );
    }

    // ============================================================
    // URL HELPERS
    // ============================================================

    private String hostOf(String url) {

        return url
                .replaceFirst("^https?://", "")
                .split("/")[0];
    }

    private String pathOf(String url) {

        String noScheme =
                url.replaceFirst("^https?://", "");

        int idx =
                noScheme.indexOf('/');

        return idx == -1
                ? ""
                : noScheme.substring(idx);
    }

    // ============================================================
    // ROUNDING
    // ============================================================

    private double round1(double value) {

        return Math.round(value * 10.0) / 10.0;
    }
}