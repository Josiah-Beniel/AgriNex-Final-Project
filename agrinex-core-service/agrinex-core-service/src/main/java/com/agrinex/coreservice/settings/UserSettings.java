package com.agrinex.coreservice.settings;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Table;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table("user_settings")
public class UserSettings {

    @Id
    private Long id;
    private Long userId;
    @Builder.Default
    private String theme = "system";
    @Builder.Default
    private String language = "en";
    @Builder.Default
    private boolean highContrast = false;
    @Builder.Default
    private boolean largeText = false;
    @Builder.Default
    private boolean notifyWeather = true;
    @Builder.Default
    private boolean notifyAi = true;
    @Builder.Default
    private boolean notifySystem = true;
    private Instant updatedAt;
}
