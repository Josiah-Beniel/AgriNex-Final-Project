package com.agrinex.coreservice.officer;

import com.agrinex.coreservice.officer.dto.DistrictResponse;
import com.agrinex.coreservice.officer.dto.OfficerOverviewResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/**
 * Powers the Officer Command Center (app.officer.jsx) — cross-district analytics for
 * agriculture department staff. District aggregates are seeded once at startup and can
 * later be wired to a scheduled job that recomputes them from real farm/risk data.
 */
@Service
@RequiredArgsConstructor
public class OfficerService {

    private final DistrictRepository districtRepository;

    private record Seed(String name, int farms, double yieldIdx, double risk) {}

    private static final List<Seed> SEED_DISTRICTS = List.of(
            new Seed("Thanjavur", 1840, 92, 18),
            new Seed("Tiruvarur", 1320, 86, 24),
            new Seed("Nagapattinam", 1610, 78, 42),
            new Seed("Pudukkottai", 980, 81, 31),
            new Seed("Mayiladuthurai", 1110, 88, 22),
            new Seed("Karur", 720, 74, 55)
    );

    @EventListener(ApplicationReadyEvent.class)
    public void seedDistrictsIfEmpty() {
        if (districtRepository.count() > 0) return;
        for (Seed s : SEED_DISTRICTS) {
            districtRepository.save(District.builder()
                    .name(s.name())
                    .state("Tamil Nadu")
                    .totalFarms(s.farms())
                    .avgYieldIndex(BigDecimal.valueOf(s.yieldIdx()))
                    .avgRiskScore(BigDecimal.valueOf(s.risk()))
                    .activeAdvisories((int) Math.round(s.risk() / 4))
                    .updatedAt(Instant.now())
                    .build());
        }
    }

    public OfficerOverviewResponse getOverview() {
        List<District> districts = new java.util.ArrayList<>();
        districtRepository.findAll().forEach(districts::add);
        int totalFarmers = districts.stream().mapToInt(District::getTotalFarms).sum();
        double avgYield = districts.stream().mapToDouble(d -> d.getAvgYieldIndex().doubleValue()).average().orElse(0);
        int highRisk = districts.stream()
                .mapToInt(d -> (int) Math.round(d.getTotalFarms() * (d.getAvgRiskScore().doubleValue() / 100.0) * 0.4))
                .sum();
        int advisories = districts.stream().mapToInt(District::getActiveAdvisories).sum();

        List<DistrictResponse> districtResponses = districts.stream().map(DistrictResponse::from).toList();
        return new OfficerOverviewResponse(totalFarmers, Math.round(avgYield * 10) / 10.0, highRisk, advisories, districtResponses);
    }
}
