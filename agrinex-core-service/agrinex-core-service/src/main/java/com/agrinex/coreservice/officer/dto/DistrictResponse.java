package com.agrinex.coreservice.officer.dto;

import com.agrinex.coreservice.officer.District;

public record DistrictResponse(String name, int totalFarms, double avgYieldIndex, double avgRiskScore, int activeAdvisories) {
    public static DistrictResponse from(District d) {
        return new DistrictResponse(d.getName(), d.getTotalFarms(), d.getAvgYieldIndex().doubleValue(),
                d.getAvgRiskScore().doubleValue(), d.getActiveAdvisories());
    }
}
