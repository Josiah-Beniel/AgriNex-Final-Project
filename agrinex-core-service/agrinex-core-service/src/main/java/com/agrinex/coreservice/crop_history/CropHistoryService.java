package com.agrinex.coreservice.crop_history;

import com.agrinex.coreservice.common.exception.ResourceNotFoundException;
import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.crop_history.dto.CropHistoryRequest;
import com.agrinex.coreservice.crop_history.dto.CropHistoryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CropHistoryService {

    private final CropHistoryRepository cropHistoryRepository;
    private final FarmService farmService;

    public CropHistoryResponse create(Long userId, CropHistoryRequest req) {

        Farm farm = farmService.getPrimaryFarm(userId);

        CropHistory cropHistory = CropHistory.builder()
                .farmId(farm.getId())
                .currentCrop(req.currentCrop())
                .previousCrop(req.previousCrop())
                .nextCrop(req.nextCrop())
                .cropVariety(req.cropVariety())
                .cropSeason(req.cropSeason())
                .sowingDate(req.sowingDate())
                .harvestDate(req.harvestDate())
                .cropDuration(req.cropDuration())
                .expectedYield(req.expectedYield())
                .actualYield(req.actualYield())
                .yieldUnit(req.yieldUnit())
                .seedSource(req.seedSource())
                .seedTreatment(req.seedTreatment())
                .seedRate(req.seedRate())
                .spacing(req.spacing())
                .germination(req.germination())
                .intercrop(req.intercrop())
                .cultivationMethod(req.cultivationMethod())
                .marketDestination(req.marketDestination())
                .remarks(req.remarks())
                .createdAt(Instant.now())
                .updatedAt(Instant.now())
                .build();

        return CropHistoryResponse.from(
                cropHistoryRepository.save(cropHistory)
        );
    }

    public List<CropHistoryResponse> list(Long userId) {

        Farm farm = farmService.getPrimaryFarm(userId);

        return cropHistoryRepository
                .findByFarmIdOrderBySowingDateDesc(farm.getId())
                .stream()
                .map(CropHistoryResponse::from)
                .toList();
    }

    public CropHistoryResponse get(Long userId, Long id) {

        Farm farm = farmService.getPrimaryFarm(userId);

        CropHistory cropHistory = cropHistoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Crop history not found: " + id
                        )
                );

        if (!cropHistory.getFarmId().equals(farm.getId())) {
            throw new ResourceNotFoundException(
                    "Crop history not found: " + id
            );
        }

        return CropHistoryResponse.from(cropHistory);
    }

    public CropHistoryResponse update(
            Long userId,
            Long id,
            CropHistoryRequest req
    ) {

        Farm farm = farmService.getPrimaryFarm(userId);

        CropHistory cropHistory = cropHistoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Crop history not found: " + id
                        )
                );

        if (!cropHistory.getFarmId().equals(farm.getId())) {
            throw new ResourceNotFoundException(
                    "Crop history not found: " + id
            );
        }

        cropHistory.setCurrentCrop(req.currentCrop());
        cropHistory.setPreviousCrop(req.previousCrop());
        cropHistory.setNextCrop(req.nextCrop());
        cropHistory.setCropVariety(req.cropVariety());
        cropHistory.setCropSeason(req.cropSeason());
        cropHistory.setSowingDate(req.sowingDate());
        cropHistory.setHarvestDate(req.harvestDate());
        cropHistory.setCropDuration(req.cropDuration());
        cropHistory.setExpectedYield(req.expectedYield());
        cropHistory.setActualYield(req.actualYield());
        cropHistory.setYieldUnit(req.yieldUnit());
        cropHistory.setSeedSource(req.seedSource());
        cropHistory.setSeedTreatment(req.seedTreatment());
        cropHistory.setSeedRate(req.seedRate());
        cropHistory.setSpacing(req.spacing());
        cropHistory.setGermination(req.germination());
        cropHistory.setIntercrop(req.intercrop());
        cropHistory.setCultivationMethod(req.cultivationMethod());
        cropHistory.setMarketDestination(req.marketDestination());
        cropHistory.setRemarks(req.remarks());
        cropHistory.setUpdatedAt(Instant.now());

        return CropHistoryResponse.from(
                cropHistoryRepository.save(cropHistory)
        );
    }

    public void delete(Long userId, Long id) {

        Farm farm = farmService.getPrimaryFarm(userId);

        CropHistory cropHistory = cropHistoryRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Crop history not found: " + id
                        )
                );

        if (!cropHistory.getFarmId().equals(farm.getId())) {
            throw new ResourceNotFoundException(
                    "Crop history not found: " + id
            );
        }

        cropHistoryRepository.delete(cropHistory);
    }
}
