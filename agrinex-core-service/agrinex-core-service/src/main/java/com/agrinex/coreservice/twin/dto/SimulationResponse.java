package com.agrinex.coreservice.twin.dto;

public record SimulationResponse(

        String crop,

        double predictedYield,

        long profitPerAcre,

        long totalProfit,

        double riskScore,

        double confidence,

        String aiNarrative,

        String farmName,

        String district,

        String state,

        double areaAcres,

        String soilType,

        String irrigationType,

        double soilMoisture,

        double ndvi,

        String recommendation

) {
}