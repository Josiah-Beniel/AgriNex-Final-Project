package com.agrinex.coreservice.crop_history;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.crop_history.dto.CropHistoryRequest;
import com.agrinex.coreservice.crop_history.dto.CropHistoryResponse;
import com.agrinex.coreservice.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/crop-history")
@RequiredArgsConstructor
public class CropHistoryController {

    private final CropHistoryService cropHistoryService;

    @PostMapping
    public ApiResponse<CropHistoryResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CropHistoryRequest request
    ) {
        return ApiResponse.ok(
                cropHistoryService.create(principal.getId(), request)
        );
    }

    @GetMapping
    public ApiResponse<List<CropHistoryResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ApiResponse.ok(
                cropHistoryService.list(principal.getId())
        );
    }

    @GetMapping("/{id}")
    public ApiResponse<CropHistoryResponse> get(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ApiResponse.ok(
                cropHistoryService.get(principal.getId(), id)
        );
    }

    @PutMapping("/{id}")
    public ApiResponse<CropHistoryResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody CropHistoryRequest request
    ) {
        return ApiResponse.ok(
                cropHistoryService.update(
                        principal.getId(),
                        id,
                        request
                )
        );
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        cropHistoryService.delete(principal.getId(), id);
        return ApiResponse.ok(null);
    }
}
