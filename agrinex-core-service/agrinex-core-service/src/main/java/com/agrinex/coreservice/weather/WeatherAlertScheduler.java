package com.agrinex.coreservice.weather;

import com.agrinex.coreservice.farm.Farm;
import com.agrinex.coreservice.farm.FarmRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class WeatherAlertScheduler {

    private final FarmRepository farmRepository;
    private final WeatherAlertService weatherAlertService;

    /**
     * Runs the weather alert check every 30 minutes.
     *
     * fixedDelay means:
     * The next execution starts 30 minutes AFTER
     * the previous execution has completely finished.
     */
    @Scheduled(fixedDelay = 30 * 60 * 1000)
    public void checkWeatherAlerts() {

        log.info("==============================================");
        log.info("WEATHER ALERT SCHEDULER STARTED");
        log.info("==============================================");

        int farmCount = 0;

        try {

            Iterable<Farm> farms = farmRepository.findAll();

            for (Farm farm : farms) {

                farmCount++;

                try {

                    log.info(
                            "Checking weather for user {} | farm {} | district {}",
                            farm.getUserId(),
                            farm.getFarmName(),
                            farm.getDistrict()
                    );

                    weatherAlertService.checkWeatherForFarmer(
                            farm.getUserId()
                    );

                } catch (Exception e) {

                    log.error(
                            "Weather check failed for user {} | farm {}",
                            farm.getUserId(),
                            farm.getFarmName(),
                            e
                    );
                }
            }

            log.info(
                    "Weather alert check completed. Farms checked: {}",
                    farmCount
            );

        } catch (Exception e) {

            log.error(
                    "Failed to retrieve farms for weather alert check",
                    e
            );

        } finally {

            log.info("WEATHER ALERT SCHEDULER FINISHED");
            log.info("==============================================");
        }
    }
}