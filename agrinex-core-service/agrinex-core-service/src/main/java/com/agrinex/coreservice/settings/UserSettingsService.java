
package com.agrinex.coreservice.settings;

import com.agrinex.coreservice.settings.UserSettingsRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class UserSettingsService {

    private final UserSettingsRepository userSettingsRepository;

    public UserSettings get(Long userId) {
        return userSettingsRepository.findByUserId(userId)
                .orElseGet(() ->
                        userSettingsRepository.save(
                                UserSettings.builder()
                                        .userId(userId)
                                        .updatedAt(Instant.now())
                                        .build()
                        )
                );
    }

    public UserSettings update(Long userId, UserSettingsRequest req) {

        UserSettings settings = get(userId);

        if (req.getTheme() != null) {
            settings.setTheme(req.getTheme());
        }

        if (req.getLanguage() != null) {
            settings.setLanguage(req.getLanguage());
        }

        if (req.getHighContrast() != null) {
            settings.setHighContrast(req.getHighContrast());
        }

        if (req.getLargeText() != null) {
            settings.setLargeText(req.getLargeText());
        }

        if (req.getNotifyWeather() != null) {
            settings.setNotifyWeather(req.getNotifyWeather());
        }

        if (req.getNotifyAi() != null) {
            settings.setNotifyAi(req.getNotifyAi());
        }

        if (req.getNotifySystem() != null) {
            settings.setNotifySystem(req.getNotifySystem());
        }

        settings.setUpdatedAt(Instant.now());

        return userSettingsRepository.save(settings);
    }
}
