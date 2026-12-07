package com.agrinex.coreservice.risk.dto;

import java.util.List;

public record RiskOverviewResponse(

        double overallScore,

        String overallLevel,

        List<RiskItemResponse> risks,

        List<TrendPoint> weeklyTrend

) {

   public record TrendPoint(
        String week,
        Double drought,
        Double flood,
        Double pest
) {}
}