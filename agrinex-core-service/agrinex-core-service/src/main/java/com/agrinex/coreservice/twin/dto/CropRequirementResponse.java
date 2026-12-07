package com.agrinex.coreservice.twin.dto;

public record CropRequirementResponse(

        String crop,

        double acres,

        double hectares,

        String requirementType,

        double requirementPerHectare,

        String requirementUnit,

        double totalRequirement,

        double seedPrice,

        double estimatedSeedCost,

        String source,

        String note

) {
}