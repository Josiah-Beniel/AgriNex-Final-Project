package com.agrinex.coreservice.twin.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record SimulationRequest(

        @NotBlank(message = "Crop is required.")
        String crop,

        @NotNull(message = "Rainfall percentage is required.")
        @DecimalMin(value = "0", message = "Rainfall percentage must be between 0 and 100.")
        @DecimalMax(value = "100", message = "Rainfall percentage must be between 0 and 100.")
        Double rainfallPct,

        @NotNull(message = "Fertilizer percentage is required.")
        @DecimalMin(value = "0", message = "Fertilizer percentage must be between 0 and 100.")
        @DecimalMax(value = "100", message = "Fertilizer percentage must be between 0 and 100.")
        Double fertilizerPct,

        @NotNull(message = "Irrigation percentage is required.")
        @DecimalMin(value = "0", message = "Irrigation percentage must be between 0 and 100.")
        @DecimalMax(value = "100", message = "Irrigation percentage must be between 0 and 100.")
        Double irrigationPct

) {
}