package com.agrinex.coreservice.farm;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.farm.dto.FarmRequest;
import com.agrinex.coreservice.farm.dto.FarmResponse;
import com.agrinex.coreservice.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/farms")
@RequiredArgsConstructor
public class FarmController {

    private final FarmService farmService;

    @PostMapping
    public ApiResponse<FarmResponse> create(@AuthenticationPrincipal UserPrincipal principal,
                                             @Valid @RequestBody FarmRequest req) {
        return ApiResponse.ok("Farm onboarded successfully.", FarmResponse.from(farmService.create(principal.getId(), req)));
    }

    @GetMapping
    public ApiResponse<List<FarmResponse>> list(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(farmService.listForUser(principal.getId()).stream().map(FarmResponse::from).toList());
    }

    @GetMapping("/primary")
    public ApiResponse<FarmResponse> primary(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(FarmResponse.from(farmService.getPrimaryFarm(principal.getId())));
    }

    @PutMapping("/{id}")
    public ApiResponse<FarmResponse> update(@AuthenticationPrincipal UserPrincipal principal,
                                             @PathVariable Long id, @Valid @RequestBody FarmRequest req) {
        return ApiResponse.ok("Farm updated.", FarmResponse.from(farmService.update(id, principal.getId(), req)));
    }
}
