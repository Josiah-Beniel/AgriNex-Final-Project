package com.agrinex.coreservice.twin.dto;

public record CurrentTwinResponse(

        String crop,

        String farmName,

        String district,

        String state,

        double areaAcres,

        String soilType,

        String irrigationType,

        double temperatureC,

        int humidityPct,

        double windKmh,

        String weatherCondition,

        double forecastRainfallMm,

        double soilMoisture,

        double ndvi,

        double riskScore,

        double confidence,

        String recommendation,

        String aiNarrative

) {
}