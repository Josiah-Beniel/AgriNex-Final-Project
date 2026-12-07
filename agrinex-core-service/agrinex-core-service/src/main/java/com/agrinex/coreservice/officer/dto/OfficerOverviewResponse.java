package com.agrinex.coreservice.officer.dto;

import java.util.List;

public record OfficerOverviewResponse(
        int totalFarmers, double avgYieldIndex, int highRiskFarms, int activeAdvisories,
        List<DistrictResponse> districts
) {}
