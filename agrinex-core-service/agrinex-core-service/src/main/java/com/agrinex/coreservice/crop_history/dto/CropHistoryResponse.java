package com.agrinex.coreservice.crop_history.dto;

import com.agrinex.coreservice.crop_history.CropHistory;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CropHistoryResponse(
        Long id,
        Long farmId,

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

    public static CropHistoryResponse from(CropHistory c) {
        return new CropHistoryResponse(
                c.getId(),
                c.getFarmId(),

                c.getCurrentCrop(),
                c.getPreviousCrop(),
                c.getNextCrop(),
                c.getCropVariety(),
                c.getCropSeason(),

                c.getSowingDate(),
                c.getHarvestDate(),
                c.getCropDuration(),

                c.getExpectedYield(),
                c.getActualYield(),
                c.getYieldUnit(),

                c.getSeedSource(),
                c.getSeedTreatment(),
                c.getSeedRate(),
                c.getSpacing(),
                c.getGermination(),

                c.getIntercrop(),
                c.getCultivationMethod(),
                c.getMarketDestination(),

                c.getRemarks()
        );
    }
}