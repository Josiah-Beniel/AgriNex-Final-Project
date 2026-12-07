package com.agrinex.coreservice.twin;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.security.UserPrincipal;
import com.agrinex.coreservice.twin.dto.CurrentTwinResponse;
import com.agrinex.coreservice.twin.dto.NextCropRequest;
import com.agrinex.coreservice.twin.dto.ScenarioSaveRequest;
import com.agrinex.coreservice.twin.dto.SimulationRequest;
import com.agrinex.coreservice.twin.dto.SimulationResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/twin")
@RequiredArgsConstructor
public class TwinController {

    private final TwinService twinService;
    private final FarmService farmService;
    private final TwinSimulationRepository twinSimulationRepository;

    @PostMapping("/simulate")
    public ApiResponse<SimulationResponse> simulate(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SimulationRequest req
    ) {
        return ApiResponse.ok(
                twinService.simulate(principal.getId(), req)
        );
    }

    @GetMapping("/current")
    public ApiResponse<CurrentTwinResponse> current(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ApiResponse.ok(
                twinService.getCurrentTwin(principal.getId())
        );
    }

    @GetMapping("/history")
    public ApiResponse<List<TwinSimulation>> history(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Farm farm = farmService.getPrimaryFarm(principal.getId());

        List<TwinSimulation> history =
                twinSimulationRepository
                        .findTop10ByFarmIdOrderByCreatedAtDesc(farm.getId());

        return ApiResponse.ok(history);
    }

    @GetMapping("/scenarios")
    public ApiResponse<List<TwinSimulation>> scenarios(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        return ApiResponse.ok(
                twinService.getScenarios(principal.getId())
        );
    }

    @GetMapping("/scenarios/{id}")
    public ApiResponse<TwinSimulation> scenario(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ApiResponse.ok(
                twinService.getScenario(principal.getId(), id)
        );
    }

    @DeleteMapping("/scenarios/{id}")
    public ApiResponse<Void> deleteScenario(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        twinService.deleteScenario(principal.getId(), id);
        return ApiResponse.ok(null);
    }

    @PostMapping("/scenarios")
    public ApiResponse<TwinSimulation> saveScenario(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ScenarioSaveRequest req
    ) {
        return ApiResponse.ok(
                twinService.saveScenario(principal.getId(), req)
        );
    }

    /*
     * ============================================================
     * NEXT CROP
     * ============================================================
     *
     * Selecting a crop switches the Digital Twin simulation
     * to that crop using the logged-in farmer's existing farm,
     * acreage, soil, irrigation and weather data.
     *
     * Request:
     *
     * {
     *     "crop": "Mango"
     * }
     *
     * Response:
     * SimulationResponse
     * ============================================================
     */
    @PostMapping("/next-crop")
    public ApiResponse<SimulationResponse> nextCrop(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody NextCropRequest req
    ) {
        return ApiResponse.ok(
                twinService.switchToNextCrop(
                        principal.getId(),
                        req
                )
        );
    }
}