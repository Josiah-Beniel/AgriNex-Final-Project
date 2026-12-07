
package com.agrinex.coreservice.farm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public class FarmRequest {

    @NotBlank
    private String farmName;

    private String village;

    @NotBlank
    private String district;

    private String state;

    private Double latitude;

    private Double longitude;

    @NotNull
    @PositiveOrZero
    private BigDecimal areaAcres;

    @NotBlank
    private String primaryCrop;

    private String soilType;

    private String irrigationType;

    public FarmRequest() {
    }

    public FarmRequest(
            String farmName,
            String village,
            String district,
            String state,
            Double latitude,
            Double longitude,
            BigDecimal areaAcres,
            String primaryCrop,
            String soilType,
            String irrigationType
    ) {
        this.farmName = farmName;
        this.village = village;
        this.district = district;
        this.state = state;
        this.latitude = latitude;
        this.longitude = longitude;
        this.areaAcres = areaAcres;
        this.primaryCrop = primaryCrop;
        this.soilType = soilType;
        this.irrigationType = irrigationType;
    }

    public String getFarmName() {
        return farmName;
    }

    public void setFarmName(String farmName) {
        this.farmName = farmName;
    }

    public String getVillage() {
        return village;
    }

    public void setVillage(String village) {
        this.village = village;
    }

    public String getDistrict() {
        return district;
    }

    public void setDistrict(String district) {
        this.district = district;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public BigDecimal getAreaAcres() {
        return areaAcres;
    }

    public void setAreaAcres(BigDecimal areaAcres) {
        this.areaAcres = areaAcres;
    }

    public String getPrimaryCrop() {
        return primaryCrop;
    }

    public void setPrimaryCrop(String primaryCrop) {
        this.primaryCrop = primaryCrop;
    }

    public String getSoilType() {
        return soilType;
    }

    public void setSoilType(String soilType) {
        this.soilType = soilType;
    }

    public String getIrrigationType() {
        return irrigationType;
    }

    public void setIrrigationType(String irrigationType) {
        this.irrigationType = irrigationType;
    }
}