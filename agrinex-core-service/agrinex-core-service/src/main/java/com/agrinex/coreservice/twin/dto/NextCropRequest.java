package com.agrinex.coreservice.twin.dto;

import jakarta.validation.constraints.NotBlank;

public record NextCropRequest(

        @NotBlank(message = "Crop name is required")
        String crop

) {
}