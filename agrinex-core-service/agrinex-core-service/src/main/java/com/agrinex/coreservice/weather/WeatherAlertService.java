package com.agrinex.coreservice.weather;

import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmService;
import com.agrinex.coreservice.notification.NotificationCategory;
import com.agrinex.coreservice.notification.NotificationService;
import com.agrinex.coreservice.weather.dto.WeatherResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class WeatherAlertService {

    private final WeatherService weatherService;
    private final FarmService farmService;
    private final NotificationService notificationService;

    /**
     * Checks the weather conditions for a farmer's primary farm
     * and creates notifications when dangerous conditions are detected.
     */
    public void checkWeatherForFarmer(Long userId) {

        Farm farm = farmService.getPrimaryFarm(userId);

        WeatherResponse weather =
                weatherService.getWeatherForRegion(
                        farm.getDistrict(),
                        farm.getState()
                );

        log.info(
                "Checking weather alerts for user {} | farm {} | district {}",
                userId,
                farm.getFarmName(),
                farm.getDistrict()
        );

        checkHeavyRain(userId, farm, weather);
        checkExtremeHeat(userId, farm, weather);
        checkStrongWind(userId, farm, weather);
        checkHighHumidity(userId, farm, weather);
    }

    /**
     * Heavy rain alert.
     *
     * Creates an alert when forecast rainfall reaches
     * or exceeds 50 mm.
     */
    private void checkHeavyRain(
            Long userId,
            Farm farm,
            WeatherResponse weather
    ) {

        List<WeatherResponse.DailyForecast> forecast =
                weather.forecast();

        if (forecast == null || forecast.isEmpty()) {
            log.info(
                    "No weather forecast available for user {}",
                    userId
            );
            return;
        }

        for (WeatherResponse.DailyForecast day : forecast) {

            double rainfall = day.rainfallMm();

            log.info(
                    "Rainfall forecast for {}: {} mm",
                    day.day(),
                    rainfall
            );

            if (rainfall >= 50) {

                String title = "Heavy Rain Alert";

                String message =
                        "Heavy rainfall of approximately "
                                + rainfall
                                + " mm is expected on "
                                + day.day()
                                + " in "
                                + farm.getDistrict()
                                + ". Avoid unnecessary irrigation and "
                                + "ensure proper drainage around your farm.";

                notificationService.create(
                        userId,
                        NotificationCategory.WEATHER,
                        "danger",
                        title,
                        message
                );

                log.warn(
                        "HEAVY RAIN ALERT created for user {} | rainfall: {} mm | day: {}",
                        userId,
                        rainfall,
                        day.day()
                );

                break;
            }
        }
    }

    /**
     * Extreme heat alert.
     *
     * Creates an alert when the current temperature
     * reaches or exceeds 40°C.
     */
    private void checkExtremeHeat(
            Long userId,
            Farm farm,
            WeatherResponse weather
    ) {

        double temperature = weather.temperatureC();

        if (temperature >= 40) {

            String title = "Extreme Heat Alert";

            String message =
                    "Temperature has reached "
                            + temperature
                            + "°C in "
                            + farm.getDistrict()
                            + ". Monitor your crops carefully and "
                            + "provide irrigation where necessary.";

            notificationService.create(
                    userId,
                    NotificationCategory.WEATHER,
                    "danger",
                    title,
                    message
            );

            log.warn(
                    "EXTREME HEAT ALERT created for user {} | temperature: {}°C",
                    userId,
                    temperature
            );
        }
    }

    /**
     * Strong wind alert.
     *
     * Creates a warning when wind speed reaches
     * or exceeds 40 km/h.
     */
    private void checkStrongWind(
            Long userId,
            Farm farm,
            WeatherResponse weather
    ) {

        double wind = weather.windKmh();

        if (wind >= 40) {

            String title = "Strong Wind Alert";

            String message =
                    "Strong winds of approximately "
                            + wind
                            + " km/h are currently reported in "
                            + farm.getDistrict()
                            + ". Protect young plants and check "
                            + "support structures around your farm.";

            notificationService.create(
                    userId,
                    NotificationCategory.WEATHER,
                    "amber",
                    title,
                    message
            );

            log.warn(
                    "STRONG WIND ALERT created for user {} | wind: {} km/h",
                    userId,
                    wind
            );
        }
    }

    /**
     * High humidity warning.
     *
     * Creates a warning when humidity is high and
     * temperature conditions are favorable for fungal problems.
     */
    private void checkHighHumidity(
            Long userId,
            Farm farm,
            WeatherResponse weather
    ) {

        int humidity = weather.humidityPct();
        double temperature = weather.temperatureC();

        if (humidity >= 85
                && temperature >= 20
                && temperature <= 32) {

            String title = "High Humidity Warning";

            String message =
                    "High humidity of "
                            + humidity
                            + "% has been reported in "
                            + farm.getDistrict()
                            + ". Monitor your "
                            + farm.getPrimaryCrop()
                            + " crop for signs of fungal disease.";

            notificationService.create(
                    userId,
                    NotificationCategory.WEATHER,
                    "amber",
                    title,
                    message
            );

            log.warn(
                    "HIGH HUMIDITY WARNING created for user {} | humidity: {}%",
                    userId,
                    humidity
            );
        }
    }
}