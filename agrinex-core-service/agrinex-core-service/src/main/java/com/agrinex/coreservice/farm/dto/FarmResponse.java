package com.agrinex.coreservice.farm.dto;

import com.agrinex.coreservice.farm.Farm;

import java.math.BigDecimal;

public record FarmResponse(
        Long id, String farmName, String village, String district, String state, String country,
        Double latitude, Double longitude, BigDecimal areaAcres, String primaryCrop,
        String soilType, String irrigationType
) {
    public static FarmResponse from(Farm f) {
        return new FarmResponse(f.getId(), f.getFarmName(), f.getVillage(), f.getDistrict(), f.getState(),
                f.getCountry(), f.getLatitude(), f.getLongitude(), f.getAreaAcres(), f.getPrimaryCrop(),
                f.getSoilType(), f.getIrrigationType());
    }
}
