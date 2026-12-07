package com.agrinex.coreservice.crop_history;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table("crop_history")
public class CropHistory {

    @Id
    private Long id;

    private Long farmId;

    private String currentCrop;
    private String previousCrop;
    private String nextCrop;
    private String cropVariety;
    private String cropSeason;

    private LocalDate sowingDate;
    private LocalDate harvestDate;
    private Integer cropDuration;

    private BigDecimal expectedYield;
    private BigDecimal actualYield;
    private String yieldUnit;

    private String seedSource;
    private String seedTreatment;
    private String seedRate;
    private String spacing;
    private String germination;

    private String intercrop;
    private String cultivationMethod;
    private String marketDestination;

    private String remarks;

    private Instant createdAt;
    private Instant updatedAt;
}