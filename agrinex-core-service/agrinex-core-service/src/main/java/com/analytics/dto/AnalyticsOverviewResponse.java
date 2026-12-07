package com.agrinex.coreservice.analytics.dto;

import java.util.List;

public record AnalyticsOverviewResponse(

        String farmName,

        String district,

        String state,

        double areaAcres,

        Kpis kpis,

        List<YieldPoint> yieldTrend,

        List<RainfallPoint> rainfallTrend,

        List<ProfitPoint> profitTrend,

        RiskSummary riskSummary,

        List<ResourceUsage> resourceUsage

) {

    public record Kpis(
            double predictedYieldTPerAcre,
            long profitForecastInr,
            double overallRiskScore,
            String riskLevel,
            int farmHealthScore
    ) {
    }

    public record YieldPoint(
            String period,
            double actual,
            double predicted
    ) {
    }

    public record RainfallPoint(
            String period,
            double mm
    ) {
    }

    public record ProfitPoint(
            String period,
            long profitInr
    ) {
    }

    public record RiskSummary(
            double overallScore,
            String overallLevel,
            double drought,
            double flood,
            double lowYield,
            double pest
    ) {
    }

    public record ResourceUsage(
            String key,
            int usagePct
    ) {
    }
}