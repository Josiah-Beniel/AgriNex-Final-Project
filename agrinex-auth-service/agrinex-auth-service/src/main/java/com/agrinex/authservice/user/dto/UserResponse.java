package com.agrinex.authservice.user.dto;

import com.agrinex.authservice.user.User;

import java.time.Instant;

public record UserResponse(
        Long id,
        String fullName,
        String email,
        String phone,
        String role,
        String preferredLanguage,
        boolean emailVerified,
        boolean enabled,
        Instant createdAt,
        Instant updatedAt
) {
    public static UserResponse from(User u) {
        return new UserResponse(u.getId(), u.getFullName(), u.getEmail(), u.getPhone(), u.getRole().name(),
                u.getPreferredLanguage(), u.isEmailVerified(), u.isEnabled(), u.getCreatedAt(), u.getUpdatedAt());
    }
}
