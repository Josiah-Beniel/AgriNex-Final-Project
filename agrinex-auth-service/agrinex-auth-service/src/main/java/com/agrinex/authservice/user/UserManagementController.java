package com.agrinex.authservice.user;

import com.agrinex.authservice.common.ApiResponse;
import com.agrinex.authservice.user.dto.UpdateRoleRequest;
import com.agrinex.authservice.user.dto.UserResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * User management for administrators — list accounts, change roles (ADMIN/OFFICER/FARMER),
 * enable/disable accounts. Secured by SecurityConfig: only ROLE_ADMIN may call these.
 */
@RestController
@RequestMapping("/api/v1/auth/users")
@RequiredArgsConstructor
public class UserManagementController {

    private final UserService userService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<List<UserResponse>> listUsers() {
        return ApiResponse.ok(userService.listAll().stream().map(UserResponse::from).toList());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserResponse> getUser(@PathVariable Long id) {
        return ApiResponse.ok(UserResponse.from(userService.getById(id)));
    }

    @PatchMapping("/{id}/role")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserResponse> updateRole(@PathVariable Long id, @Valid @RequestBody UpdateRoleRequest req) {
        return ApiResponse.ok("Role updated.", UserResponse.from(userService.updateRole(id, req.role())));
    }

    @PatchMapping("/{id}/enable")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserResponse> enable(@PathVariable Long id) {
        return ApiResponse.ok("Account enabled.", UserResponse.from(userService.setEnabled(id, true)));
    }

    @PatchMapping("/{id}/disable")
    @PreAuthorize("hasRole('ADMIN')")
    public ApiResponse<UserResponse> disable(@PathVariable Long id) {
        return ApiResponse.ok("Account disabled.", UserResponse.from(userService.setEnabled(id, false)));
    }
}
