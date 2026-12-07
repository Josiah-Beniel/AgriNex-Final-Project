package com.agrinex.coreservice.dashboard.dto;

import com.agrinex.coreservice.weather.dto.WeatherResponse;

import java.util.List;

public record DashboardResponse(
        String farmerGreetingName,
        String farmName,
        Kpis kpis,
        List<YieldPoint> yieldTrend,
        List<RainPoint> rainfallTrend,
        List<ResourceUsage> resourceUsage,
        WeatherResponse weather
) {
    public record Kpis(double predictedYieldTPerAcre, int farmHealthScore, String riskLevel, long profitForecastInr) {}
    public record YieldPoint(String period, double actual, double predicted) {}
    public record RainPoint(String period, double mm) {}
    public record ResourceUsage(String key, int usagePct) {}
}
