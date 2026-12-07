package com.agrinex.coreservice.crop_history;

import org.springframework.data.repository.CrudRepository;

import java.util.List;

public interface CropHistoryRepository extends CrudRepository<CropHistory, Long> {

    List<CropHistory> findByFarmIdOrderBySowingDateDesc(Long farmId);

}
