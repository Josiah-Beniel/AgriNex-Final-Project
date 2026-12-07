package com.agrinex.authservice.user.dto;

import jakarta.validation.constraints.NotNull;

import com.agrinex.authservice.user.UserRole;

public record UpdateRoleRequest(@NotNull UserRole role) {}
