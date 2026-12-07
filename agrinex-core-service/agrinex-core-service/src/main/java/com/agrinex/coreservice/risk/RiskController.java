package com.agrinex.coreservice.risk;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.risk.agrio.AgrioRiskService;
import com.agrinex.coreservice.risk.agrio.dto.AgrioDiagnosisResponse;
import com.agrinex.coreservice.risk.agrio.dto.AgrioRiskResponse;
import com.agrinex.coreservice.risk.dto.RiskOverviewResponse;
import com.agrinex.coreservice.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/risk")
@RequiredArgsConstructor
public class RiskController {

    private final RiskService riskService;
    private final AgrioRiskService agrioRiskService;

    /**
     * Existing AgriNex risk overview.
     *
     * Kept unchanged so the existing Risk Analysis functionality
     * is not removed while Agrio integration is added.
     */
    @GetMapping("/overview")
    public ApiResponse<RiskOverviewResponse> overview(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ApiResponse.ok(
                riskService.getOverviewForUser(principal.getId())
        );
    }

    /**
     * Agrio disease-risk analysis.
     *
     * Uses the logged-in farmer's:
     * - Primary crop
     * - Farm latitude
     * - Farm longitude
     *
     * Example:
     * GET /api/v1/risk/agrio
     */
    @GetMapping("/agrio")
    public ApiResponse<AgrioRiskResponse> agrioRisk(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "en") String language
    ) {
        return ApiResponse.ok(
                agrioRiskService.getDiseaseRisk(
                        principal.getId(),
                        language
                )
        );
    }

    /**
     * Agrio image diagnosis.
     *
     * Accepts a crop/leaf image from the farmer and sends it
     * to Agrio for crop/disease/pest diagnosis.
     *
     * The Agrio API key remains inside the backend.
     */
    @PostMapping(
            value = "/agrio/diagnose",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ApiResponse<AgrioDiagnosisResponse> diagnose(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestPart("file") MultipartFile file,
            @RequestParam(required = false) String crop
    ) {

        try {

            AgrioDiagnosisResponse result =
                    agrioRiskService.diagnoseImage(
                            principal.getId(),
                            file.getBytes(),
                            file.getOriginalFilename(),
                            crop
                    );

            return ApiResponse.ok(result);

        } catch (java.io.IOException ex) {

            return ApiResponse.error(
                    "Unable to read uploaded image: " + ex.getMessage()
            );
        }
    }
}