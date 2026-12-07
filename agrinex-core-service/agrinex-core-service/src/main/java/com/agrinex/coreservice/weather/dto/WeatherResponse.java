package com.agrinex.coreservice.weather.dto;

import java.util.List;

public record WeatherResponse(
        String locationName,
        double temperatureC,
        double feelsLikeC,
        String condition,
        int humidityPct,
        double windKmh,
        double uvIndex,
        List<DailyForecast> forecast
) {
    public record DailyForecast(String day, double minC, double maxC, String condition, double rainfallMm) {}
}
