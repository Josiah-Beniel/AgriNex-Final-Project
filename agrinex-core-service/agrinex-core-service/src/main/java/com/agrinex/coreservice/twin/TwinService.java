package com.agrinex.coreservice.twin;

import com.agrinex.coreservice.ai.AiChatService;
import com.agrinex.coreservice.common.exception.BadRequestException;
import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.twin.dto.CurrentTwinResponse;
import com.agrinex.coreservice.twin.dto.NextCropRequest;
import com.agrinex.coreservice.twin.dto.ScenarioSaveRequest;
import com.agrinex.coreservice.twin.dto.SimulationRequest;
import com.agrinex.coreservice.twin.dto.SimulationResponse;
import com.agrinex.coreservice.weather.WeatherService;
import com.agrinex.coreservice.weather.dto.WeatherResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class TwinService {

    private final TwinSimulationRepository twinSimulationRepository;
    private final FarmService farmService;
    private final AiChatService aiChatService;
    private final WeatherService weatherService;

    /*
     * ============================================================
     * SUPPORTED CROPS
     * ============================================================
     *
     * These are the current Digital Twin simulation/demo values.
     *
     * They can later be replaced with predictions from a trained
     * ML model when a real historical agriculture dataset/model
     * is available.
     */

    private static final Map<String, Double> BASE_YIELD_T_PER_ACRE =
            createYieldMap();

    private static final Map<String, Double> BASE_PRICE_PER_UNIT =
            createPriceMap();

    private static Map<String, Double> createYieldMap() {

        Map<String, Double> map =
                new LinkedHashMap<>();

        map.put("Paddy", 3.8);
        map.put("Wheat", 3.2);
        map.put("Maize", 5.1);
        map.put("Cotton", 1.8);
        map.put("Sugarcane", 78.0);
        map.put("Groundnut", 2.4);
        map.put("Mango", 6.0);
        map.put("Banana", 18.0);
        map.put("Tomato", 12.0);
        map.put("Onion", 10.0);
        map.put("Potato", 9.0);
        map.put("Chilli", 2.5);
        map.put("Turmeric", 5.5);
        map.put("Coconut", 5.0);
        map.put("Millet", 2.2);

        return Map.copyOf(map);
    }

    private static Map<String, Double> createPriceMap() {

        Map<String, Double> map =
                new LinkedHashMap<>();

        map.put("Paddy", 22.0);
        map.put("Wheat", 25.0);
        map.put("Maize", 18.0);
        map.put("Cotton", 65.0);
        map.put("Sugarcane", 3.2);
        map.put("Groundnut", 52.0);
        map.put("Mango", 60.0);
        map.put("Banana", 22.0);
        map.put("Tomato", 25.0);
        map.put("Onion", 30.0);
        map.put("Potato", 22.0);
        map.put("Chilli", 110.0);
        map.put("Turmeric", 75.0);
        map.put("Coconut", 30.0);
        map.put("Millet", 35.0);

        return Map.copyOf(map);
    }

    /*
     * ============================================================
     * WHAT-IF DIGITAL TWIN SIMULATION
     * ============================================================
     *
     * The farmer can select ANY supported crop.
     *
     * Farm details always come from the authenticated farmer.
     *
     * The selected crop comes from the simulation request.
     */

    public SimulationResponse simulate(
            Long userId,
            SimulationRequest req
    ) {

        if (userId == null) {
            throw new BadRequestException(
                    "User ID is required."
            );
        }

        if (req == null) {
            throw new BadRequestException(
                    "Simulation request is required."
            );
        }

        validatePercentage(
                "rainfallPct",
                req.rainfallPct()
        );

        validatePercentage(
                "fertilizerPct",
                req.fertilizerPct()
        );

        validatePercentage(
                "irrigationPct",
                req.irrigationPct()
        );

        /*
         * Crop comes from the simulation request.
         *
         * It is NOT forced to the farmer's current crop.
         */

        String crop =
                normalizeCrop(req.crop());

        validateCrop(crop);

        /*
         * Farm still belongs to the logged-in user.
         */

        Farm farm =
                farmService.getPrimaryFarm(userId);

        double area =
                getArea(farm);

        /*
         * --------------------------------------------------------
         * REAL WEATHER
         * --------------------------------------------------------
         */

        WeatherResponse weather =
                getWeatherSafely(farm);

        double currentTemperature = 0.0;
        int humidity = 0;
        double windKmh = 0.0;
        double forecastRainfallMm = 0.0;
        String currentCondition = "Unavailable";

        if (weather != null) {

            currentTemperature =
                    weather.temperatureC();

            humidity =
                    weather.humidityPct();

            windKmh =
                    weather.windKmh();

            currentCondition =
                    safe(weather.condition());

            forecastRainfallMm =
                    getForecastRainfall(weather);
        }

        /*
         * --------------------------------------------------------
         * USER WHAT-IF SCENARIO
         * --------------------------------------------------------
         */

        double rainfallOptimality =
                optimality(
                        req.rainfallPct(),
                        70.0
                );

        double fertilizerOptimality =
                optimality(
                        req.fertilizerPct(),
                        55.0
                );

        double irrigationOptimality =
                optimality(
                        req.irrigationPct(),
                        60.0
                );

        double optimality =
                rainfallOptimality * 0.40
                        + fertilizerOptimality * 0.35
                        + irrigationOptimality * 0.25;

        /*
         * --------------------------------------------------------
         * YIELD
         * --------------------------------------------------------
         */

        Double baseYield =
                BASE_YIELD_T_PER_ACRE.get(crop);

        Double price =
                BASE_PRICE_PER_UNIT.get(crop);

        if (baseYield == null || price == null) {
            throw new BadRequestException(
                    "Crop model data is unavailable for: "
                            + crop
            );
        }

        double predictedYield =
                round2(
                        baseYield
                                * (0.7 + optimality * 0.6)
                );

        /*
         * --------------------------------------------------------
         * PROFIT
         * --------------------------------------------------------
         */

        long profitPerAcre =
                Math.round(
                        predictedYield
                                * price
                                * 1000
                );

        long totalProfit =
                Math.round(
                        profitPerAcre * area
                );

        /*
         * --------------------------------------------------------
         * WEATHER-AWARE RISK
         * --------------------------------------------------------
         */

        double risk =
                calculateRisk(
                        optimality,
                        currentTemperature,
                        humidity,
                        windKmh,
                        forecastRainfallMm
                );

        /*
         * --------------------------------------------------------
         * CONFIDENCE
         * --------------------------------------------------------
         */

        double confidence =
                calculateConfidence(
                        optimality
                );

        /*
         * --------------------------------------------------------
         * DIGITAL TWIN INDICATORS
         * --------------------------------------------------------
         */

        double soilMoisture =
                round1(
                        40.0
                                + req.irrigationPct() * 0.40
                );

        double ndvi =
                calculateNdvi(
                        confidence
                );

        /*
         * --------------------------------------------------------
         * RECOMMENDATION
         * --------------------------------------------------------
         */

        String recommendation =
                buildRecommendation(
                        crop,
                        risk,
                        req.rainfallPct(),
                        req.fertilizerPct(),
                        req.irrigationPct(),
                        currentTemperature,
                        humidity,
                        windKmh,
                        forecastRainfallMm
                );

        /*
         * --------------------------------------------------------
         * AI CONTEXT
         * --------------------------------------------------------
         */

        String context =
                String.format(
                        Locale.US,
                        "Digital Twin simulation for %s. "
                                + "Farm: %s, district: %s, "
                                + "state: %s, area: %.2f acres, "
                                + "soil: %s, irrigation type: %s. "
                                + "Scenario inputs: rainfall %.0f%% "
                                + "of normal, fertilizer %.0f%%, "
                                + "irrigation %.0f%%. "
                                + "Real weather: temperature %.1f°C, "
                                + "humidity %d%%, wind %.1f km/h, "
                                + "condition %s, forecast rainfall %.1f mm. "
                                + "Predicted yield %.2f tonnes/acre. "
                                + "Profit per acre ₹%,d. "
                                + "Total farm profit ₹%,d. "
                                + "Risk %.0f%%. Confidence %.0f%%. "
                                + "Estimated soil moisture %.1f%%. "
                                + "Estimated NDVI %.2f. "
                                + "Recommendation: %s",
                        crop,
                        safe(farm.getFarmName()),
                        safe(farm.getDistrict()),
                        safe(farm.getState()),
                        area,
                        safe(farm.getSoilType()),
                        safe(farm.getIrrigationType()),
                        req.rainfallPct(),
                        req.fertilizerPct(),
                        req.irrigationPct(),
                        currentTemperature,
                        humidity,
                        windKmh,
                        currentCondition,
                        forecastRainfallMm,
                        predictedYield,
                        profitPerAcre,
                        totalProfit,
                        risk,
                        confidence,
                        soilMoisture,
                        ndvi,
                        recommendation
                );

        String narrative =
                aiChatService.generateNarrative(
                        context
                );

        /*
         * simulate() does NOT save.
         */

        return new SimulationResponse(
                crop,
                predictedYield,
                profitPerAcre,
                totalProfit,
                risk,
                confidence,
                narrative,
                safe(farm.getFarmName()),
                safe(farm.getDistrict()),
                safe(farm.getState()),
                area,
                safe(farm.getSoilType()),
                safe(farm.getIrrigationType()),
                soilMoisture,
                ndvi,
                recommendation
        );
    }

    /*
     * ============================================================
     * SWITCH DIGITAL TWIN TO NEXT CROP
     * ============================================================
     *
     * This is the NEW Next Crop flow.
     *
     * The farmer selects a crop.
     *
     * No seed quantity.
     * No seed price.
     * No acreage input.
     *
     * The existing farm acreage, soil, irrigation and weather
     * information are automatically used.
     *
     * The selected crop becomes the simulation crop immediately.
     */

    public SimulationResponse switchToNextCrop(
            Long userId,
            NextCropRequest req
    ) {

        if (userId == null) {
            throw new BadRequestException(
                    "User ID is required."
            );
        }

        if (req == null) {
            throw new BadRequestException(
                    "Next crop request is required."
            );
        }

        if (req.crop() == null
                || req.crop().isBlank()) {

            throw new BadRequestException(
                    "Crop is required."
            );
        }

        String crop =
                normalizeCrop(req.crop());

        validateCrop(crop);

        /*
         * Reuse the existing Digital Twin simulation engine.
         *
         * The farmer's own farm is loaded inside simulate().
         *
         * The selected crop is used as the simulation crop.
         *
         * Default starting scenario:
         * rainfall    = 70%
         * fertilizer  = 55%
         * irrigation  = 60%
         */

        return simulate(
                userId,
                new SimulationRequest(
                        crop,
                        70.0,
                        55.0,
                        60.0
                )
        );
    }

    /*
     * ============================================================
     * SAVE SCENARIO
     * ============================================================
     */

    public TwinSimulation saveScenario(
            Long userId,
            ScenarioSaveRequest req
    ) {

        if (userId == null) {
            throw new BadRequestException(
                    "User ID is required."
            );
        }

        if (req == null) {
            throw new BadRequestException(
                    "Scenario request is required."
            );
        }

        if (req.scenarioName() == null
                || req.scenarioName().isBlank()) {

            throw new BadRequestException(
                    "Scenario name is required."
            );
        }

        Farm farm =
                farmService.getPrimaryFarm(userId);

        /*
         * Run the selected crop simulation first.
         */

        SimulationResponse result =
                simulate(
                        userId,
                        new SimulationRequest(
                                req.crop(),
                                req.rainfallPct(),
                                req.fertilizerPct(),
                                req.irrigationPct()
                        )
                );

        TwinSimulation scenario =
                TwinSimulation.builder()
                        .farmId(farm.getId())
                        .scenarioName(
                                req.scenarioName().trim()
                        )
                        .crop(result.crop())
                        .rainfallPct(
                                bd(req.rainfallPct())
                        )
                        .fertilizerPct(
                                bd(req.fertilizerPct())
                        )
                        .irrigationPct(
                                bd(req.irrigationPct())
                        )
                        .predictedYield(
                                bd(result.predictedYield())
                        )
                        .predictedProfit(
                                bd(result.totalProfit())
                        )
                        .riskScore(
                                bd(result.riskScore())
                        )
                        .confidence(
                                bd(result.confidence())
                        )
                        .aiNarrative(
                                result.aiNarrative()
                        )
                        .createdAt(
                                Instant.now()
                        )
                        .build();

        return twinSimulationRepository.save(
                scenario
        );
    }

    /*
     * ============================================================
     * CURRENT DIGITAL TWIN
     * ============================================================
     *
     * This endpoint represents the farmer's CURRENT crop.
     *
     * The /simulate endpoint can simulate ANY supported crop.
     *
     * The /next-crop endpoint can also simulate ANY supported crop.
     */

    public CurrentTwinResponse getCurrentTwin(
            Long userId
    ) {

        if (userId == null) {
            throw new BadRequestException(
                    "User ID is required."
            );
        }

        Farm farm =
                farmService.getPrimaryFarm(userId);

        String crop =
                normalizeCrop(
                        farm.getPrimaryCrop()
                );

        if (crop == null
                || crop.isBlank()) {

            crop = "Paddy";
        }

        if (!BASE_YIELD_T_PER_ACRE.containsKey(crop)) {
            crop = "Paddy";
        }

        double area =
                getArea(farm);

        WeatherResponse weather =
                getWeatherSafely(farm);

        /*
         * Weather unavailable fallback.
         */

        if (weather == null) {

            return new CurrentTwinResponse(
                    crop,
                    safe(farm.getFarmName()),
                    safe(farm.getDistrict()),
                    safe(farm.getState()),
                    area,
                    safe(farm.getSoilType()),
                    safe(farm.getIrrigationType()),
                    0.0,
                    0,
                    0.0,
                    "Weather unavailable",
                    0.0,
                    0.0,
                    0.55,
                    50.0,
                    70.0,
                    "Weather data is temporarily unavailable. "
                            + "Please try again shortly.",
                    "The Digital Twin could not retrieve current "
                            + "weather for this farm."
            );
        }

        double temperature =
                weather.temperatureC();

        int humidity =
                weather.humidityPct();

        double windKmh =
                weather.windKmh();

        String condition =
                safe(weather.condition());

        double forecastRainfallMm =
                getForecastRainfall(weather);

        /*
         * Convert rainfall into existing 0-100 scale.
         */

        double rainfallScenario =
                rainfallScenarioFromWeather(
                        forecastRainfallMm
                );

        double fertilizerScenario =
                55.0;

        double irrigationScenario =
                irrigationScenarioFromFarm(
                        farm.getIrrigationType()
                );

        double rainfallOptimality =
                optimality(
                        rainfallScenario,
                        70.0
                );

        double fertilizerOptimality =
                optimality(
                        fertilizerScenario,
                        55.0
                );

        double irrigationOptimality =
                optimality(
                        irrigationScenario,
                        60.0
                );

        double optimality =
                rainfallOptimality * 0.40
                        + fertilizerOptimality * 0.35
                        + irrigationOptimality * 0.25;

        double baseYield =
                BASE_YIELD_T_PER_ACRE.get(crop);

        double price =
                BASE_PRICE_PER_UNIT.get(crop);

        double predictedYield =
                round2(
                        baseYield
                                * (0.7 + optimality * 0.6)
                );

        long profitPerAcre =
                Math.round(
                        predictedYield
                                * price
                                * 1000
                );

        long totalProfit =
                Math.round(
                        profitPerAcre * area
                );

        double risk =
                calculateRisk(
                        optimality,
                        temperature,
                        humidity,
                        windKmh,
                        forecastRainfallMm
                );

        double confidence =
                calculateConfidence(
                        optimality
                );

        double soilMoisture =
                estimateCurrentSoilMoisture(
                        irrigationScenario,
                        forecastRainfallMm
                );

        double ndvi =
                calculateNdvi(
                        confidence
                );

        String recommendation =
                buildRecommendation(
                        crop,
                        risk,
                        rainfallScenario,
                        fertilizerScenario,
                        irrigationScenario,
                        temperature,
                        humidity,
                        windKmh,
                        forecastRainfallMm
                );

        String context =
                String.format(
                        Locale.US,
                        "Current Digital Twin state for %s. "
                                + "Farm: %s, district: %s, state: %s, "
                                + "area: %.2f acres, soil: %s, irrigation: %s. "
                                + "Current weather: %.1f°C, humidity %d%%, "
                                + "wind %.1f km/h, condition %s, "
                                + "forecast rainfall %.1f mm. "
                                + "Current scenario: rainfall %.0f%%, "
                                + "fertilizer %.0f%%, irrigation %.0f%%. "
                                + "Predicted yield %.2f tonnes/acre. "
                                + "Profit per acre ₹%,d. "
                                + "Total farm profit ₹%,d. "
                                + "Risk %.0f%%. Confidence %.0f%%. "
                                + "Estimated soil moisture %.1f%%. "
                                + "Estimated NDVI %.2f. "
                                + "Recommendation: %s",
                        crop,
                        safe(farm.getFarmName()),
                        safe(farm.getDistrict()),
                        safe(farm.getState()),
                        area,
                        safe(farm.getSoilType()),
                        safe(farm.getIrrigationType()),
                        temperature,
                        humidity,
                        windKmh,
                        condition,
                        forecastRainfallMm,
                        rainfallScenario,
                        fertilizerScenario,
                        irrigationScenario,
                        predictedYield,
                        profitPerAcre,
                        totalProfit,
                        risk,
                        confidence,
                        soilMoisture,
                        ndvi,
                        recommendation
                );

        String narrative =
                aiChatService.generateNarrative(
                        context
                );

        return new CurrentTwinResponse(
                crop,
                safe(farm.getFarmName()),
                safe(farm.getDistrict()),
                safe(farm.getState()),
                area,
                safe(farm.getSoilType()),
                safe(farm.getIrrigationType()),
                temperature,
                humidity,
                windKmh,
                condition,
                forecastRainfallMm,
                soilMoisture,
                ndvi,
                risk,
                confidence,
                recommendation,
                narrative
        );
    }

    /*
     * ============================================================
     * SCENARIO MANAGEMENT
     * ============================================================
     */

    public List<TwinSimulation> getScenarios(
            Long userId
    ) {

        if (userId == null) {
            throw new BadRequestException(
                    "User ID is required."
            );
        }

        Farm farm =
                farmService.getPrimaryFarm(userId);

        return twinSimulationRepository
                .findByFarmIdOrderByCreatedAtDesc(
                        farm.getId()
                );
    }

    public TwinSimulation getScenario(
            Long userId,
            Long scenarioId
    ) {

        if (userId == null) {
            throw new BadRequestException(
                    "User ID is required."
            );
        }

        if (scenarioId == null) {
            throw new BadRequestException(
                    "Scenario ID is required."
            );
        }

        Farm farm =
                farmService.getPrimaryFarm(userId);

        return twinSimulationRepository
                .findByIdAndFarmId(
                        scenarioId,
                        farm.getId()
                )
                .orElseThrow(() ->
                        new BadRequestException(
                                "Digital Twin scenario not found."
                        )
                );
    }

    public void deleteScenario(
            Long userId,
            Long scenarioId
    ) {

        if (userId == null) {
            throw new BadRequestException(
                    "User ID is required."
            );
        }

        if (scenarioId == null) {
            throw new BadRequestException(
                    "Scenario ID is required."
            );
        }

        Farm farm =
                farmService.getPrimaryFarm(userId);

        long deleted =
                twinSimulationRepository
                        .deleteByIdAndFarmId(
                                scenarioId,
                                farm.getId()
                        );

        if (deleted == 0) {
            throw new BadRequestException(
                    "Digital Twin scenario not found."
            );
        }
    }

    /*
     * ============================================================
     * WEATHER HELPERS
     * ============================================================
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

    private double getForecastRainfall(
            WeatherResponse weather
    ) {

        if (weather.forecast() == null
                || weather.forecast().isEmpty()) {

            return 0.0;
        }

        return round1(
                weather.forecast()
                        .stream()
                        .mapToDouble(
                                WeatherResponse.DailyForecast
                                        ::rainfallMm
                        )
                        .sum()
        );
    }

    private double rainfallScenarioFromWeather(
            double rainfallMm
    ) {

        return Math.min(
                100.0,
                Math.max(
                        0.0,
                        rainfallMm * 2.0
                )
        );
    }

    private double irrigationScenarioFromFarm(
            String irrigationType
    ) {

        if (irrigationType == null
                || irrigationType.isBlank()) {

            return 55.0;
        }

        String type =
                irrigationType
                        .trim()
                        .toLowerCase(Locale.ROOT);

        if (type.contains("drip")) {
            return 70.0;
        }

        if (type.contains("sprinkler")) {
            return 60.0;
        }

        if (type.contains("canal")) {
            return 55.0;
        }

        if (type.contains("flood")) {
            return 45.0;
        }

        return 55.0;
    }

    private double estimateCurrentSoilMoisture(
            double irrigationScenario,
            double rainfallMm
    ) {

        return round1(
                Math.min(
                        95.0,
                        Math.max(
                                25.0,
                                40.0
                                        + irrigationScenario * 0.35
                                        + Math.min(
                                        rainfallMm,
                                        30.0
                                ) * 0.50
                        )
                )
        );
    }

    /*
     * ============================================================
     * MODEL HELPERS
     * ============================================================
     */

    private double calculateRisk(
            double optimality,
            double temperature,
            int humidity,
            double windKmh,
            double forecastRainfallMm
    ) {

        double risk =
                100.0
                        - optimality * 90.0;

        if (temperature >= 40.0) {

            risk += 15.0;

        } else if (temperature >= 35.0) {

            risk += 8.0;
        }

        if (humidity >= 85) {
            risk += 8.0;
        }

        if (windKmh >= 40.0) {
            risk += 10.0;
        }

        if (forecastRainfallMm >= 50.0) {

            risk += 20.0;

        } else if (forecastRainfallMm >= 25.0) {

            risk += 10.0;
        }

        return Math.max(
                8.0,
                Math.min(
                        100.0,
                        Math.round(risk)
                )
        );
    }

    private double calculateConfidence(
            double optimality
    ) {

        return Math.max(
                60.0,
                Math.min(
                        98.0,
                        Math.round(
                                78.0
                                        + optimality * 18.0
                        )
                )
        );
    }

    private double calculateNdvi(
            double confidence
    ) {

        return round2(
                0.55
                        + (confidence - 78.0) / 100.0
        );
    }

    private double optimality(
            double value,
            double ideal
    ) {

        return Math.max(
                0.0,
                1.0
                        - Math.abs(
                        value - ideal
                ) / 120.0
        );
    }

    /*
     * ============================================================
     * VALIDATION
     * ============================================================
     */

    private void validatePercentage(
            String fieldName,
            Double value
    ) {

        if (value == null
                || Double.isNaN(value)
                || Double.isInfinite(value)
                || value < 0
                || value > 100) {

            throw new BadRequestException(
                    fieldName
                            + " must be between 0 and 100."
            );
        }
    }

    private void validateCrop(
            String crop
    ) {

        if (crop == null
                || crop.isBlank()) {

            throw new BadRequestException(
                    "Crop is required."
            );
        }

        if (!BASE_YIELD_T_PER_ACRE.containsKey(crop)) {

            throw new BadRequestException(
                    "Unsupported crop: "
                            + crop
                            + ". Supported crops: "
                            + BASE_YIELD_T_PER_ACRE.keySet()
            );
        }
    }

    /*
     * ============================================================
     * CROP NORMALIZATION
     * ============================================================
     *
     * mango
     * Mango
     * MANGO
     *
     * all become:
     *
     * Mango
     */

    private String normalizeCrop(
            String crop
    ) {

        if (crop == null
                || crop.isBlank()) {

            return null;
        }

        String input =
                crop.trim();

        for (String supportedCrop :
                BASE_YIELD_T_PER_ACRE.keySet()) {

            if (supportedCrop.equalsIgnoreCase(input)) {
                return supportedCrop;
            }
        }

        /*
         * Common alternative names.
         */

        String normalized =
                input.toLowerCase(Locale.ROOT);

        if (normalized.equals("rice")) {
            return "Paddy";
        }

        if (normalized.equals("paddy rice")) {
            return "Paddy";
        }

        if (normalized.equals("ragi")) {
            return "Millet";
        }

        if (normalized.equals("finger millet")) {
            return "Millet";
        }

        if (normalized.equals("red chilli")) {
            return "Chilli";
        }

        return input;
    }

    /*
     * ============================================================
     * RECOMMENDATION
     * ============================================================
     */

    private String buildRecommendation(
            String crop,
            double risk,
            double rainfall,
            double fertilizer,
            double irrigation,
            double temperature,
            int humidity,
            double wind,
            double forecastRainfall
    ) {

        if (forecastRainfall >= 50.0) {

            return "Heavy rainfall is forecast. "
                    + "Avoid unnecessary irrigation, "
                    + "maintain drainage, and monitor the "
                    + crop
                    + " field closely.";
        }

        if (temperature >= 40.0) {

            return "Extreme heat is present. "
                    + "Monitor crop stress and maintain adequate irrigation.";
        }

        if (wind >= 40.0) {

            return "Strong winds are present. "
                    + "Protect young plants and inspect support structures.";
        }

        if (humidity >= 85) {

            return "High humidity detected. Monitor "
                    + crop
                    + " for fungal disease and avoid excessive irrigation.";
        }

        if (risk >= 70) {

            if (irrigation < 45) {

                return "Risk is high. "
                        + "Consider increasing irrigation intensity.";
            }

            if (rainfall < 40) {

                return "Risk is high because rainfall is "
                        + "substantially below the preferred range.";
            }

            return "Risk is high. "
                    + "Review irrigation and fertilizer conditions.";
        }

        if (risk >= 50) {

            return "Moderate risk detected. "
                    + "Fine-tune rainfall, fertilizer, "
                    + "and irrigation conditions.";
        }

        return "Conditions are favorable for "
                + crop
                + ". The simulated scenario is relatively stable.";
    }

    /*
     * ============================================================
     * GENERAL HELPERS
     * ============================================================
     */

    private double getArea(
            Farm farm
    ) {

        return farm.getAreaAcres() == null
                ? 1.0
                : Math.max(
                farm.getAreaAcres().doubleValue(),
                0.1
        );
    }

    private BigDecimal bd(
            double value
    ) {

        return BigDecimal
                .valueOf(value)
                .setScale(
                        2,
                        RoundingMode.HALF_UP
                );
    }

    private double round1(
            double value
    ) {

        return Math.round(
                value * 10.0
        ) / 10.0;
    }

    private double round2(
            double value
    ) {

        return Math.round(
                value * 100.0
        ) / 100.0;
    }

    private String safe(
            String value
    ) {

        return value == null
                || value.isBlank()
                ? "Not specified"
                : value;
    }
}