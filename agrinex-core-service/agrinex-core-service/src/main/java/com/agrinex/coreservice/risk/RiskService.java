package com.agrinex.coreservice.risk;

import com.agrinex.coreservice.ai.AiChatService;
import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.risk.dto.RiskItemResponse;
import com.agrinex.coreservice.risk.dto.RiskOverviewResponse;
import com.agrinex.coreservice.weather.WeatherService;
import com.agrinex.coreservice.weather.dto.WeatherResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RiskService {

    private final RiskAssessmentRepository riskAssessmentRepository;
    private final FarmService farmService;
    private final AiChatService aiChatService;
    private final WeatherService weatherService;

    /**
     * Returns the risk overview for the logged-in user's primary farm.
     */
    public RiskOverviewResponse getOverviewForUser(Long userId) {

        Farm farm = farmService.getPrimaryFarm(userId);

        return getOverviewForFarm(farm);
    }

    /**
     * Returns the complete risk analysis for a farm.
     */
    public RiskOverviewResponse getOverviewForFarm(Farm farm) {

        WeatherResponse weather =
                getWeatherSafely(farm);

        List<RiskItemResponse> items =
                new ArrayList<>();

        for (RiskType type : RiskType.values()) {

            items.add(
                    computeAndPersist(
                            farm,
                            type,
                            weather
                    )
            );
        }

        double overallScore =
                calculateOverallScore(items);

        String overallLevel =
                determineOverallLevel(overallScore);

        List<RiskOverviewResponse.TrendPoint> trend =
                buildWeeklyTrend(
                        farm,
                        weather
                );

        return new RiskOverviewResponse(
                overallScore,
                overallLevel,
                items,
                trend
        );
    }

    /**
     * Calculates and persists one risk category.
     */
    private RiskItemResponse computeAndPersist(
            Farm farm,
            RiskType type,
            WeatherResponse weather
    ) {

        double score =
                calculateRiskScore(
                        farm,
                        type,
                        weather
                );

        double confidence =
                calculateConfidence(
                        farm,
                        weather
                );

        String description =
                buildRiskDescription(
                        farm,
                        type,
                        score,
                        weather
                );

        /*
         * Keep the deterministic agricultural explanation.
         * This prevents the AI layer from replacing the specific
         * risk explanation with a generic response.
         */
        String finalDescription =
                description;

        RiskAssessment assessment =
                RiskAssessment.builder()
                        .farmId(farm.getId())
                        .riskType(type)
                        .riskScore(
                                BigDecimal
                                        .valueOf(score)
                                        .setScale(
                                                2,
                                                RoundingMode.HALF_UP
                                        )
                        )
                        .confidence(
                                BigDecimal
                                        .valueOf(confidence)
                                        .setScale(
                                                2,
                                                RoundingMode.HALF_UP
                                        )
                        )
                        .description(
                                finalDescription
                        )
                        .assessedAt(
                                Instant.now()
                        )
                        .build();

        riskAssessmentRepository.save(
                assessment
        );

        return new RiskItemResponse(
                type.name(),
                score,
                confidence,
                finalDescription
        );
    }

    /**
     * Calculates weighted overall risk.
     */
    private double calculateOverallScore(
            List<RiskItemResponse> risks
    ) {

        if (risks == null
                || risks.isEmpty()) {

            return 0.0;
        }

        double drought = 0.0;
        double flood = 0.0;
        double lowYield = 0.0;
        double pest = 0.0;

        for (RiskItemResponse item : risks) {

            switch (item.type()) {

                case "DROUGHT" ->
                        drought = item.score();

                case "FLOOD" ->
                        flood = item.score();

                case "LOW_YIELD" ->
                        lowYield = item.score();

                case "PEST" ->
                        pest = item.score();

                default -> {
                    // Ignore unsupported risk types.
                }
            }
        }

        double overall =
                drought * 0.25
                        + flood * 0.20
                        + lowYield * 0.25
                        + pest * 0.30;

        return round2(
                Math.max(
                        0.0,
                        Math.min(
                                100.0,
                                overall
                        )
                )
        );
    }

    /**
     * Converts overall score to a readable risk level.
     */
    private String determineOverallLevel(
            double score
    ) {

        if (score >= 70.0) {
            return "HIGH";
        }

        if (score >= 40.0) {
            return "MODERATE";
        }

        return "LOW";
    }

    /**
     * Builds a category-specific risk explanation.
     */
    private String buildRiskDescription(
            Farm farm,
            RiskType type,
            double score,
            WeatherResponse weather
    ) {

        double rainfall =
                weather == null
                        ? 0.0
                        : getForecastRainfall(weather);

        double temperature =
                weather == null
                        ? 0.0
                        : weather.temperatureC();

        int humidity =
                weather == null
                        ? 0
                        : weather.humidityPct();

        String crop =
                safe(farm.getPrimaryCrop());

        String irrigation =
                safe(farm.getIrrigationType());

        return switch (type) {

            case DROUGHT -> {

                if (rainfall <= 5.0
                        && temperature >= 35.0) {

                    yield "Drought risk is elevated because forecast "
                            + "rainfall is low while temperatures are high. "
                            + "Monitor soil moisture and maintain irrigation.";
                }

                if (irrigation
                        .toLowerCase()
                        .contains("drip")) {

                    yield "Drought risk is relatively controlled by the "
                            + "drip irrigation system, but rainfall remains "
                            + "low. Continue monitoring soil moisture.";
                }

                yield "Drought risk is "
                        + level(score)
                        + " for "
                        + crop
                        + ". Monitor soil moisture and irrigation demand.";
            }

            case FLOOD -> {

                if (rainfall >= 50.0) {

                    yield "Flood risk is high because substantial rainfall "
                            + "is forecast. Maintain drainage and avoid "
                            + "additional irrigation.";
                }

                if (rainfall >= 25.0) {

                    yield "Flood risk is elevated because significant "
                            + "rainfall is forecast. Check field drainage.";
                }

                yield "Flood risk is "
                        + level(score)
                        + ". Current forecast rainfall does not indicate "
                        + "an immediate major flooding threat.";
            }

            case LOW_YIELD -> {

                if (temperature >= 40.0) {

                    yield "Low-yield risk is elevated because extreme heat "
                            + "can stress the "
                            + crop
                            + " crop.";
                }

                if (rainfall <= 5.0) {

                    yield "Low-yield risk is increased by limited forecast "
                            + "rainfall. Monitor irrigation and crop stress.";
                }

                yield "Low-yield risk is "
                        + level(score)
                        + " for "
                        + crop
                        + ". Continue monitoring crop and field conditions.";
            }

            case PEST -> {

                if (humidity >= 85
                        && temperature >= 20.0
                        && temperature <= 32.0) {

                    yield "Pest and fungal-disease risk is elevated because "
                            + "humidity is high and temperatures are favorable "
                            + "for disease development. Avoid excessive "
                            + "irrigation and inspect the crop regularly.";
                }

                yield "Pest risk is "
                        + level(score)
                        + " for "
                        + crop
                        + ". Monitor leaves and crop health regularly.";
            }
        };
    }

    /**
     * Calculates risk using farm attributes plus real weather.
     */
    private double calculateRiskScore(
            Farm farm,
            RiskType type,
            WeatherResponse weather
    ) {

        double score =
                baseRiskFromFarm(
                        farm,
                        type
                );

        if (weather == null) {
            return clamp(score);
        }

        double temperature =
                weather.temperatureC();

        int humidity =
                weather.humidityPct();

        double wind =
                weather.windKmh();

        double rainfall =
                getForecastRainfall(
                        weather
                );

        switch (type) {

            case DROUGHT -> {

                if (rainfall <= 5.0) {
                    score += 15.0;
                }

                if (rainfall <= 2.0) {
                    score += 10.0;
                }

                if (temperature >= 35.0) {
                    score += 10.0;
                }

                if (temperature >= 40.0) {
                    score += 10.0;
                }

                if (farm.getIrrigationType() == null
                        || farm.getIrrigationType().isBlank()) {

                    score += 12.0;
                }

                String irrigation =
                        safeLower(
                                farm.getIrrigationType()
                        );

                if (irrigation.contains("drip")) {
                    score -= 8.0;
                }
            }

            case FLOOD -> {

                if (rainfall >= 25.0) {
                    score += 20.0;
                }

                if (rainfall >= 50.0) {
                    score += 20.0;
                }

                if (humidity >= 85) {
                    score += 5.0;
                }

                String crop =
                        safeLower(
                                farm.getPrimaryCrop()
                        );

                if (crop.contains("paddy")) {
                    score += 5.0;
                }

                String irrigation =
                        safeLower(
                                farm.getIrrigationType()
                        );

                if (irrigation.contains("flood")) {
                    score += 10.0;
                }
            }

            case LOW_YIELD -> {

                if (temperature >= 35.0) {
                    score += 8.0;
                }

                if (temperature >= 40.0) {
                    score += 10.0;
                }

                if (rainfall <= 5.0) {
                    score += 10.0;
                }

                if (rainfall >= 50.0) {
                    score += 8.0;
                }

                if (wind >= 40.0) {
                    score += 10.0;
                }

                if (farm.getSoilType() == null
                        || farm.getSoilType().isBlank()) {

                    score += 5.0;
                }

                if (farm.getIrrigationType() == null
                        || farm.getIrrigationType().isBlank()) {

                    score += 5.0;
                }
            }

            case PEST -> {

                if (humidity >= 85) {
                    score += 15.0;
                }

                if (humidity >= 90) {
                    score += 10.0;
                }

                if (temperature >= 20.0
                        && temperature <= 32.0) {

                    score += 8.0;
                }

                String crop =
                        safeLower(
                                farm.getPrimaryCrop()
                        );

                if (crop.contains("cotton")) {
                    score += 8.0;
                }

                if (crop.contains("paddy")) {
                    score += 5.0;
                }
            }
        }

        return clamp(score);
    }

    /**
     * Calculates baseline risk from farm data without weather.
     */
    private double baseRiskFromFarm(
            Farm farm,
            RiskType type
    ) {

        String irrigation =
                safeLower(
                        farm.getIrrigationType()
                );

        String soil =
                safeLower(
                        farm.getSoilType()
                );

        String crop =
                safeLower(
                        farm.getPrimaryCrop()
                );

        return switch (type) {

            case DROUGHT -> {

                double value = 30.0;

                if (irrigation.contains("drip")) {
                    value -= 8.0;
                }

                if (irrigation.contains("sprinkler")) {
                    value -= 5.0;
                }

                if (irrigation.isBlank()) {
                    value += 12.0;
                }

                if (soil.contains("sandy")) {
                    value += 8.0;
                }

                yield clamp(value);
            }

            case FLOOD -> {

                double value = 20.0;

                if (crop.contains("paddy")) {
                    value += 5.0;
                }

                if (irrigation.contains("flood")) {
                    value += 12.0;
                }

                if (soil.contains("clay")) {
                    value += 5.0;
                }

                yield clamp(value);
            }

            case LOW_YIELD -> {

                double value = 25.0;

                if (soil.isBlank()) {
                    value += 8.0;
                }

                if (crop.isBlank()) {
                    value += 8.0;
                }

                if (irrigation.isBlank()) {
                    value += 8.0;
                }

                yield clamp(value);
            }

            case PEST -> {

                double value = 30.0;

                if (crop.contains("cotton")) {
                    value += 8.0;
                }

                if (crop.contains("paddy")) {
                    value += 5.0;
                }

                yield clamp(value);
            }
        };
    }

    /**
     * Calculates confidence from available farm/weather data.
     */
    private double calculateConfidence(
            Farm farm,
            WeatherResponse weather
    ) {

        double confidence = 75.0;

        if (farm.getPrimaryCrop() != null
                && !farm.getPrimaryCrop().isBlank()) {

            confidence += 5.0;
        }

        if (farm.getSoilType() != null
                && !farm.getSoilType().isBlank()) {

            confidence += 5.0;
        }

        if (farm.getIrrigationType() != null
                && !farm.getIrrigationType().isBlank()) {

            confidence += 5.0;
        }

        if (weather != null) {
            confidence += 8.0;
        }

        return Math.min(
                98.0,
                confidence
        );
    }

    /**
     * Builds a 12-week trend from actual persisted assessments.
     *
     * Missing weeks are returned as null instead of inventing
     * historical values.
     */
    private List<RiskOverviewResponse.TrendPoint> buildWeeklyTrend(
            Farm farm,
            WeatherResponse weather
    ) {

        Instant twelveWeeksAgo =
                Instant.now()
                        .minus(
                                84,
                                ChronoUnit.DAYS
                        );

        List<RiskAssessment> assessments =
                riskAssessmentRepository
                        .findByFarmIdAndAssessedAtAfterOrderByAssessedAtAsc(
                                farm.getId(),
                                twelveWeeksAgo
                        );

        /*
         * No historical assessments at all.
         */
        if (assessments == null
                || assessments.isEmpty()) {

            return List.of(
                    new RiskOverviewResponse.TrendPoint(
                            "Current",
                            round2(
                                    calculateRiskScore(
                                            farm,
                                            RiskType.DROUGHT,
                                            weather
                                    )
                            ),
                            round2(
                                    calculateRiskScore(
                                            farm,
                                            RiskType.FLOOD,
                                            weather
                                    )
                            ),
                            round2(
                                    calculateRiskScore(
                                            farm,
                                            RiskType.PEST,
                                            weather
                                    )
                            )
                    )
            );
        }

        Instant now =
                Instant.now();

        /*
         * Twelve weekly buckets:
         *
         * W1  = oldest week
         * W12 = current week
         */
        List<List<RiskAssessment>> weeklyBuckets =
                new ArrayList<>();

        for (int i = 0; i < 12; i++) {

            weeklyBuckets.add(
                    new ArrayList<>()
            );
        }

        for (RiskAssessment assessment : assessments) {

            if (assessment.getAssessedAt() == null) {
                continue;
            }

            long daysAgo =
                    Math.max(
                            0,
                            Duration
                                    .between(
                                            assessment.getAssessedAt(),
                                            now
                                    )
                                    .toDays()
                    );

            int weekIndex =
                    11
                            - (int) (
                            daysAgo / 7
                    );

            if (weekIndex < 0) {
                weekIndex = 0;
            }

            if (weekIndex > 11) {
                weekIndex = 11;
            }

            weeklyBuckets
                    .get(weekIndex)
                    .add(assessment);
        }

        List<RiskOverviewResponse.TrendPoint> trend =
                new ArrayList<>();

        for (int i = 0; i < 12; i++) {

            double drought =
                    averageRisk(
                            weeklyBuckets.get(i),
                            RiskType.DROUGHT
                    );

            double flood =
                    averageRisk(
                            weeklyBuckets.get(i),
                            RiskType.FLOOD
                    );

            double pest =
                    averageRisk(
                            weeklyBuckets.get(i),
                            RiskType.PEST
                    );

            /*
             * No fallback values here.
             *
             * A null means there is no stored observation for that
             * week. This is preferable to presenting current risk
             * as historical data.
             */
            Double droughtValue =
                    drought < 0
                            ? null
                            : round2(drought);

            Double floodValue =
                    flood < 0
                            ? null
                            : round2(flood);

            Double pestValue =
                    pest < 0
                            ? null
                            : round2(pest);

            trend.add(
                    new RiskOverviewResponse.TrendPoint(
                            "W" + (i + 1),
                            droughtValue,
                            floodValue,
                            pestValue
                    )
            );
        }

        return trend;
    }

    /**
     * Returns the average stored score for one risk type.
     */
    private double averageRisk(
            List<RiskAssessment> assessments,
            RiskType type
    ) {

        if (assessments == null
                || assessments.isEmpty()) {

            return -1.0;
        }

        double total = 0.0;
        int count = 0;

        for (RiskAssessment assessment : assessments) {

            if (assessment.getRiskType() == type
                    && assessment.getRiskScore() != null) {

                total +=
                        assessment
                                .getRiskScore()
                                .doubleValue();

                count++;
            }
        }

        if (count == 0) {
            return -1.0;
        }

        return total / count;
    }

    /**
     * Returns the total rainfall across available forecast days.
     */
    private double getForecastRainfall(
            WeatherResponse weather
    ) {

        if (weather.forecast() == null
                || weather.forecast().isEmpty()) {

            return 0.0;
        }

        return weather.forecast()
                .stream()
                .mapToDouble(
                        WeatherResponse.DailyForecast
                                ::rainfallMm
                )
                .sum();
    }

    /**
     * Safely retrieves weather.
     */
    private WeatherResponse getWeatherSafely(
            Farm farm
    ) {

        try {

            return weatherService.getWeatherForRegion(
                    farm.getDistrict(),
                    farm.getState()
            );

        } catch (Exception e) {

            return null;
        }
    }

    /**
     * Keeps scores within the intended range.
     */
    private double clamp(
            double value
    ) {

        return Math.max(
                3.0,
                Math.min(
                        96.0,
                        value
                )
        );
    }

    private double round2(
            double value
    ) {

        return Math.round(
                value * 100.0
        ) / 100.0;
    }

    private String level(
            double score
    ) {

        if (score >= 70.0) {
            return "high";
        }

        if (score >= 40.0) {
            return "moderate";
        }

        return "low";
    }

    private String safe(
            String value
    ) {

        return value == null
                || value.isBlank()
                ? "unspecified"
                : value;
    }

    private String safeLower(
            String value
    ) {

        return value == null
                ? ""
                : value.toLowerCase();
    }
}