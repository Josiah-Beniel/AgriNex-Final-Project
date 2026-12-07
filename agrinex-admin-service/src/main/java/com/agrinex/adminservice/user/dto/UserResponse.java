package com.agrinex.adminservice.user.dto;

import com.agrinex.adminservice.user.User;

import java.time.Instant;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String role,
        String status,
        String preferredLanguage,
        boolean emailVerified,
        Instant createdAt,
        Instant updatedAt
) {

    public static UserResponse from(User u) {
        return new UserResponse(
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getPhone(),
                u.getRole().name(),
                u.isEnabled() ? "ACTIVE" : "DISABLED",
                u.getPreferredLanguage(),
                u.isEmailVerified(),
                u.getCreatedAt(),
                u.getUpdatedAt()
        );
    }
}