package com.agrinex.coreservice.weather;

import com.agrinex.coreservice.common.ApiResponse;
import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.security.UserPrincipal;
import com.agrinex.coreservice.weather.dto.WeatherResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/weather")
@RequiredArgsConstructor
public class WeatherController {

    private final WeatherService weatherService;
    private final FarmService farmService;

    /**
     * Get weather for the logged-in user's primary farm.
     *
     * Example:
     * GET /api/v1/weather/my-farm
     */
    @GetMapping("/my-farm")
    public ApiResponse<WeatherResponse> myFarmWeather(
            @AuthenticationPrincipal UserPrincipal principal) {

        Farm farm = farmService.getPrimaryFarm(principal.getId());

        WeatherResponse weather = weatherService.getWeatherForRegion(
                farm.getDistrict(),
                farm.getState()
        );

        return ApiResponse.ok(weather);
    }

    /**
     * Get weather for a specific district and state.
     *
     * Example:
     * GET /api/v1/weather?district=Salem&state=Tamil%20Nadu
     */
    @GetMapping
    public ApiResponse<WeatherResponse> byRegion(
            @RequestParam String district,
            @RequestParam(defaultValue = "Tamil Nadu") String state) {

        WeatherResponse weather = weatherService.getWeatherForRegion(
                district,
                state
        );

        return ApiResponse.ok(weather);
    }
}