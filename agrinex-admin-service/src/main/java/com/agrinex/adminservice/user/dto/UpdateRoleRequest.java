package com.agrinex.adminservice.user.dto;

import com.agrinex.adminservice.user.UserRole;
import jakarta.validation.constraints.NotNull;

public record UpdateRoleRequest(@NotNull UserRole role) {}
