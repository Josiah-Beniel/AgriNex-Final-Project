package com.agrinex.coreservice.risk;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table("risk_assessments")
public class RiskAssessment {

    @Id
    private Long id;
    private Long farmId;
    private RiskType riskType;
    private BigDecimal riskScore;
    private BigDecimal confidence;
    private String description;
    private Instant assessedAt;
}
