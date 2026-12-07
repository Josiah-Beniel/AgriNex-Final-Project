package com.agrinex.coreservice.crop_history.dto;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CropHistoryRequest(

        @NotBlank(message = "Current crop is required")
        String currentCrop,

        String previousCrop,
        String nextCrop,
        String cropVariety,
        String cropSeason,

        LocalDate sowingDate,
        LocalDate harvestDate,
        Integer cropDuration,

        BigDecimal expectedYield,
        BigDecimal actualYield,
        String yieldUnit,

        String seedSource,
        String seedTreatment,
        String seedRate,
        String spacing,
        String germination,

        String intercrop,
        String cultivationMethod,
        String marketDestination,

        String remarks
) {
}