package com.agrinex.coreservice.settings;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.security.UserPrincipal;
import com.agrinex.coreservice.settings.UserSettingsRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/settings")
@RequiredArgsConstructor
public class UserSettingsController {

    private final UserSettingsService userSettingsService;

    @GetMapping
    public ApiResponse<UserSettings> get(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(userSettingsService.get(principal.getId()));
    }

    @PutMapping
    public ApiResponse<UserSettings> update(@AuthenticationPrincipal UserPrincipal principal,
                                             @RequestBody UserSettingsRequest req) {
        return ApiResponse.ok("Settings updated.", userSettingsService.update(principal.getId(), req));
    }
}
