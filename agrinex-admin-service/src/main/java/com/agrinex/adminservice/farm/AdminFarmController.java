package com.agrinex.adminservice.farm;

import com.agrinex.adminservice.common.ApiResponse;
import com.agrinex.adminservice.farm.dto.FarmResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/farms")
@RequiredArgsConstructor
public class AdminFarmController {

    private final AdminFarmService adminFarmService;

    @GetMapping
    public ApiResponse<List<FarmResponse>> listFarms() {

        return ApiResponse.ok(
                adminFarmService.listAll()
                        .stream()
                        .map(record -> FarmResponse.from(
                                record.farm(),
                                record.farmerName(),
                                record.phone()
                        ))
                        .toList()
        );
    }
}