package com.agrinex.authservice.auth.dto;

public record AuthResponse(
        Long userId,
        String fullName,
        String email,
        String role,
        String accessToken,
        String refreshToken,
        boolean emailVerified
) {}
