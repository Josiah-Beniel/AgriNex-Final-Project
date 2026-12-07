
package com.agrinex.coreservice.farm;

import com.agrinex.coreservice.common.exception.ResourceNotFoundException;
import com.agrinex.coreservice.farm.dto.FarmRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FarmService {

    private final FarmRepository farmRepository;

    public Farm create(Long userId, FarmRequest req) {
        Farm farm = Farm.builder()
                .userId(userId)
                .farmName(req.getFarmName())
                .village(req.getVillage())
                .district(req.getDistrict())
                .state(
                        req.getState() == null || req.getState().isBlank()
                                ? "Tamil Nadu"
                                : req.getState()
                )
                .country("India")
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .areaAcres(req.getAreaAcres())
                .primaryCrop(req.getPrimaryCrop())
                .soilType(req.getSoilType())
                .irrigationType(req.getIrrigationType())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        return farmRepository.save(farm);
    }

    public List<Farm> listForUser(Long userId) {
        return farmRepository.findByUserId(userId);
    }

    public Farm getPrimaryFarm(Long userId) {
        return farmRepository.findFirstByUserId(userId)
                .orElseThrow(
                        () -> new ResourceNotFoundException(
                                "No farm on record. Please complete farm onboarding."
                        )
                );
    }

    public Farm getById(Long farmId) {
        return farmRepository.findById(farmId)
                .orElseThrow(
                        () -> new ResourceNotFoundException(
                                "Farm not found: " + farmId
                        )
                );
    }

    public Farm update(Long farmId, Long userId, FarmRequest req) {
        Farm farm = getById(farmId);

        if (!farm.getUserId().equals(userId)) {
            throw new ResourceNotFoundException(
                    "Farm not found: " + farmId
            );
        }

        farm.setFarmName(req.getFarmName());
        farm.setVillage(req.getVillage());
        farm.setDistrict(req.getDistrict());

        if (req.getState() != null && !req.getState().isBlank()) {
            farm.setState(req.getState());
        }

        farm.setLatitude(req.getLatitude());
        farm.setLongitude(req.getLongitude());
        farm.setAreaAcres(req.getAreaAcres());
        farm.setPrimaryCrop(req.getPrimaryCrop());
        farm.setSoilType(req.getSoilType());
        farm.setIrrigationType(req.getIrrigationType());
        farm.setUpdatedAt(Instant.now());

        return farmRepository.save(farm);
    }
}
