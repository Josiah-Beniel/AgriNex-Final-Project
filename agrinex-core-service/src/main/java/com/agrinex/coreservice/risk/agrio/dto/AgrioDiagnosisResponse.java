package com.agrinex.coreservice.risk.agrio.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record AgrioDiagnosisResponse(

        @JsonProperty("crop")
        String crop,

        @JsonProperty("cropConfidence")
        Double cropConfidence,

        @JsonProperty("predictions")
        List<Prediction> predictions

) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Prediction(

            @JsonProperty("id")
            String id,

            @JsonProperty("confidence")
            Double confidence,

            @JsonProperty("commonName")
            String commonName,

            @JsonProperty("scientificName")
            String scientificName

    ) {
    }
}