package com.agrinex.coreservice.dashboard;

import com.agrinex.coreservice.dashboard.dto.DashboardResponse;
import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.risk.RiskService;
import com.agrinex.coreservice.risk.dto.RiskOverviewResponse;
import com.agrinex.coreservice.user.User;
import com.agrinex.coreservice.user.UserService;
import com.agrinex.coreservice.weather.WeatherService;
import com.agrinex.coreservice.weather.dto.WeatherResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Aggregates everything the main dashboard (app.index.jsx) needs in one call:
 * weather for the farm's district, yield trend, rainfall trend, resource usage,
 * and headline KPIs derived from the risk model.
 */
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final FarmService farmService;
    private final UserService userService;
    private final WeatherService weatherService;
    private final RiskService riskService;
    private final YieldPredictionRepository yieldPredictionRepository;

    private static final String[] MONTHS = {"Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"};

    public DashboardResponse getDashboard(Long userId) {
        User user = userService.getById(userId);
        Farm farm = farmService.getPrimaryFarm(userId);
        WeatherResponse weather = weatherService.getWeatherForRegion(farm.getDistrict(), farm.getState());
        RiskOverviewResponse risk = riskService.getOverviewForFarm(farm);

        List<YieldPrediction> stored = yieldPredictionRepository.findByFarmIdOrderByRecordedAtAsc(farm.getId());
        List<YieldPrediction> series = stored.isEmpty() ? seedYieldSeries(farm) : stored;

        List<DashboardResponse.YieldPoint> yieldTrend = series.stream()
                .map(y -> new DashboardResponse.YieldPoint(y.getPeriodLabel(),
                        y.getActualYield() == null ? 0 : y.getActualYield().doubleValue(),
                        y.getPredictedYield().doubleValue()))
                .toList();

        List<DashboardResponse.RainPoint> rainfallTrend = series.stream()
                .map(y -> new DashboardResponse.RainPoint(y.getPeriodLabel(),
                        y.getRainfallMm() == null ? 0 : y.getRainfallMm().doubleValue()))
                .toList();

        List<DashboardResponse.ResourceUsage> resourceUsage = List.of(
                new DashboardResponse.ResourceUsage("Water", 68),
                new DashboardResponse.ResourceUsage("Fertilizer", 52),
                new DashboardResponse.ResourceUsage("Labor", 74),
                new DashboardResponse.ResourceUsage("Diesel", 41),
                new DashboardResponse.ResourceUsage("Seeds", 30)
        );

        double predictedYield = series.isEmpty() ? 4.82 : series.get(series.size() - 1).getPredictedYield().doubleValue();
        double avgRisk = risk.risks().stream().mapToDouble(r -> r.score()).average().orElse(25);
        int farmHealth = (int) Math.round(Math.max(0, 100 - avgRisk * 0.6));
        String riskLevel = avgRisk < 25 ? "Low" : avgRisk < 55 ? "Medium" : "High";
        long profitForecast = Math.round(predictedYield * 22 * 1000
                * (farm.getAreaAcres() == null ? 1.0 : farm.getAreaAcres().doubleValue()));

        DashboardResponse.Kpis kpis = new DashboardResponse.Kpis(
                Math.round(predictedYield * 100) / 100.0, farmHealth, riskLevel, profitForecast);

        return new DashboardResponse(user.getFullName(), farm.getFarmName(), kpis, yieldTrend, rainfallTrend,
                resourceUsage, weather);
    }

    /** First-time users have no history yet — seed a believable 7-month series once. */
    private List<YieldPrediction> seedYieldSeries(Farm farm) {
        double[] actual = {38, 45, 52, 61, 70, 82, 88};
        double[] predicted = {40, 46, 51, 58, 67, 78, 86};
        double[] rain = {40, 58, 64, 94, 88, 130, 148};
        List<YieldPrediction> saved = new ArrayList<>();
        for (int i = 0; i < MONTHS.length; i++) {
            YieldPrediction yp = yieldPredictionRepository.save(YieldPrediction.builder()
                    .farmId(farm.getId())
                    .periodLabel(MONTHS[i])
                    .actualYield(BigDecimal.valueOf(actual[i]))
                    .predictedYield(BigDecimal.valueOf(predicted[i]))
                    .rainfallMm(BigDecimal.valueOf(rain[i]))
                    .recordedAt(Instant.now())
                    .build());
            saved.add(yp);
        }
        return saved;
    }
}
