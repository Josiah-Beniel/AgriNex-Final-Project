package com.agrinex.coreservice.twin.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ScenarioSaveRequest(

        @NotBlank(message = "Scenario name is required.")
        String scenarioName,

        @NotBlank(message = "Crop is required.")
        String crop,

        @NotNull
        @DecimalMin("0")
        @DecimalMax("100")
        Double rainfallPct,

        @NotNull
        @DecimalMin("0")
        @DecimalMax("100")
        Double fertilizerPct,

        @NotNull
        @DecimalMin("0")
        @DecimalMax("100")
        Double irrigationPct

) {
}