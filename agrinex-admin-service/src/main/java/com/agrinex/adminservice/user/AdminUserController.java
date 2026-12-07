package com.agrinex.adminservice.user;

import com.agrinex.adminservice.common.ApiResponse;
import com.agrinex.adminservice.user.dto.CreateUserRequest;
import com.agrinex.adminservice.user.dto.UpdateRoleRequest;
import com.agrinex.adminservice.user.dto.UserResponse;

import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/users")
@RequiredArgsConstructor
public class AdminUserController {

    private final AdminUserService adminUserService;

    @GetMapping
    public ApiResponse<List<UserResponse>> listUsers() {

        return ApiResponse.ok(
                adminUserService.listAll()
                        .stream()
                        .map(UserResponse::from)
                        .toList()
        );
    }

    @GetMapping("/{id}")
    public ApiResponse<UserResponse> getUser(
            @PathVariable Long id) {

        return ApiResponse.ok(
                UserResponse.from(
                        adminUserService.getById(id)
                )
        );
    }

    @PostMapping
    public ApiResponse<UserResponse> createUser(
            @Valid @RequestBody CreateUserRequest request) {

        return ApiResponse.ok(
                "User created successfully.",
                UserResponse.from(
                        adminUserService.createUser(request)
                )
        );
    }

    @PatchMapping("/{id}/role")
    public ApiResponse<UserResponse> updateRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRoleRequest request) {

        return ApiResponse.ok(
                "Role updated.",
                UserResponse.from(
                        adminUserService.updateRole(
                                id,
                                request.role()
                        )
                )
        );
    }

    @PatchMapping("/{id}/enable")
    public ApiResponse<UserResponse> enable(
            @PathVariable Long id) {

        return ApiResponse.ok(
                "Account enabled.",
                UserResponse.from(
                        adminUserService.setEnabled(id, true)
                )
        );
    }

    @PatchMapping("/{id}/disable")
    public ApiResponse<UserResponse> disable(
            @PathVariable Long id) {

        return ApiResponse.ok(
                "Account disabled.",
                UserResponse.from(
                        adminUserService.setEnabled(id, false)
                )
        );
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteUser(
            @PathVariable Long id) {

        adminUserService.deleteUser(id);

        return ApiResponse.ok(
                "User deleted successfully.",
                null
        );
    }
}