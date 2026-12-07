package com.agrinex.coreservice.risk;

import org.springframework.data.repository.CrudRepository;

import java.time.Instant;
import java.util.List;

public interface RiskAssessmentRepository
        extends CrudRepository<RiskAssessment, Long> {

    List<RiskAssessment> findByFarmIdOrderByAssessedAtDesc(
            Long farmId
    );

    List<RiskAssessment> findByFarmIdAndAssessedAtAfterOrderByAssessedAtAsc(
            Long farmId,
            Instant assessedAt
    );

    List<RiskAssessment> findByFarmIdAndRiskTypeOrderByAssessedAtDesc(
            Long farmId,
            RiskType riskType
    );
}