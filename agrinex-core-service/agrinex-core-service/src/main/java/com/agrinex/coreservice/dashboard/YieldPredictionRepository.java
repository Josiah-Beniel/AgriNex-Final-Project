package com.agrinex.coreservice.dashboard;

import org.springframework.data.repository.CrudRepository;

import java.util.List;

public interface YieldPredictionRepository extends CrudRepository<YieldPrediction, Long> {
    List<YieldPrediction> findByFarmIdOrderByRecordedAtAsc(Long farmId);
}
