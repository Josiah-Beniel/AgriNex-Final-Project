package com.agrinex.coreservice.officer;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.officer.dto.OfficerOverviewResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Restricted to ROLE_OFFICER / ROLE_ADMIN via SecurityConfig. */
@RestController
@RequestMapping("/api/v1/officer")
@RequiredArgsConstructor
public class OfficerController {

    private final OfficerService officerService;

    @GetMapping("/overview")
    public ApiResponse<OfficerOverviewResponse> overview() {
        return ApiResponse.ok(officerService.getOverview());
    }
}
