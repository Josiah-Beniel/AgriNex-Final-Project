package com.agrinex.adminservice.user.dto;

import com.agrinex.adminservice.user.UserRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateUserRequest(

        @NotBlank
        String fullName,

        @NotBlank
        @Email
        String email,

        String phone,

        @NotBlank
        @Size(min = 6)
        String password,

        @NotNull
        UserRole role,

        String preferredLanguage

) {
}