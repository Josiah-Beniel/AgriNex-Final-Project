package com.agrinex.coreservice.twin;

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
@Table("twin_simulations")
public class TwinSimulation {

    @Id
    private Long id;

    private Long farmId;

    private String scenarioName;

    private String crop;

    private BigDecimal rainfallPct;

    private BigDecimal fertilizerPct;

    private BigDecimal irrigationPct;

    private BigDecimal predictedYield;

    private BigDecimal predictedProfit;

    private BigDecimal riskScore;

    private BigDecimal confidence;

    private String aiNarrative;

    private Instant createdAt;
}