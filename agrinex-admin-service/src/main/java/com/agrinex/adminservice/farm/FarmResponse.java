package com.agrinex.adminservice.farm.dto;

import com.agrinex.adminservice.farm.Farm;

import java.math.BigDecimal;

public record FarmResponse(
        Long farmId,
        Long farmerId,
        String farmerName,
        String phone,
        String farmName,
        String village,
        String district,
        String state,
        String country,
        Double latitude,
        Double longitude,
        BigDecimal areaAcres,
        String primaryCrop,
        String soilType,
        String irrigationType
) {

    public static FarmResponse from(Farm farm, String farmerName, String phone) {

        return new FarmResponse(
                farm.getId(),
                farm.getUserId(),
                farmerName,
                phone,
                farm.getFarmName(),
                farm.getVillage(),
                farm.getDistrict(),
                farm.getState(),
                farm.getCountry(),
                farm.getLatitude(),
                farm.getLongitude(),
                farm.getAreaAcres(),
                farm.getPrimaryCrop(),
                farm.getSoilType(),
                farm.getIrrigationType()
        );
    }
}