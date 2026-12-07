package com.agrinex.coreservice.dashboard;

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
@Table("yield_predictions")
public class YieldPrediction {

    @Id
    private Long id;
    private Long farmId;
    private String periodLabel;
    private BigDecimal actualYield;
    private BigDecimal predictedYield;
    private BigDecimal rainfallMm;
    private Instant recordedAt;
}
