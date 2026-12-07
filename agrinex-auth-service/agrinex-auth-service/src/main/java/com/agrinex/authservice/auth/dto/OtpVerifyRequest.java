package com.agrinex.authservice.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record OtpVerifyRequest(
        @NotBlank @Email String email,
        @NotBlank(message = "OTP code is required") String otpCode
) {}
