package com.agrinex.adminservice.farm;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder(toBuilder = true)
@NoArgsConstructor
@AllArgsConstructor
@Table("farms")
public class Farm {

    @Id
    private Long id;

    private Long userId;

    private String farmName;

    private String village;

    private String district;

    @Builder.Default
    private String state = "Tamil Nadu";

    @Builder.Default
    private String country = "India";

    private Double latitude;

    private Double longitude;

    private BigDecimal areaAcres;

    @Builder.Default
    private String primaryCrop = "Paddy";

    private String soilType;

    private String irrigationType;

    private Instant createdAt;

    private Instant updatedAt;
}