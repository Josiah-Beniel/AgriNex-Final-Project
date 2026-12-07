package com.agrinex.coreservice.ai.dto;

import jakarta.validation.constraints.NotBlank;

public record ChatRequest(
        @NotBlank(message = "Message text is required") String message,
        String language   // ta, en, hi, te, ml, kn — defaults to "en"
) {}
