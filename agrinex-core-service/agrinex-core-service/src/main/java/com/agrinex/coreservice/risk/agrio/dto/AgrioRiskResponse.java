package com.agrinex.coreservice.risk.agrio.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.Map;

@JsonIgnoreProperties(ignoreUnknown = true)
public record AgrioRiskResponse(

        @JsonProperty("levels")
        Map<String, Object> levels,

        @JsonProperty("verbals")
        Map<String, Object> verbals

) {
}