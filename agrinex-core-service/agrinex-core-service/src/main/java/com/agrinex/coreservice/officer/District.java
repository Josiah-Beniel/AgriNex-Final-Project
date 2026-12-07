package com.agrinex.coreservice.officer;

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
@Table("DISTRICTS")
public class District {

    @Id
    private Long id;
    private String name;
    @Builder.Default
    private String state = "Tamil Nadu";
    private Integer totalFarms;
    private BigDecimal avgYieldIndex;
    private BigDecimal avgRiskScore;
    private Integer activeAdvisories;
    private Instant updatedAt;
}
