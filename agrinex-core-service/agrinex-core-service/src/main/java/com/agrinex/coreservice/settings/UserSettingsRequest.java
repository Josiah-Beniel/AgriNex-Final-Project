
package com.agrinex.coreservice.settings;

public class UserSettingsRequest {

    private String theme;
    private String language;
    private Boolean highContrast;
    private Boolean largeText;
    private Boolean notifyWeather;
    private Boolean notifyAi;
    private Boolean notifySystem;

    public UserSettingsRequest() {
    }

    public String getTheme() {
        return theme;
    }

    public void setTheme(String theme) {
        this.theme = theme;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public Boolean getHighContrast() {
        return highContrast;
    }

    public void setHighContrast(Boolean highContrast) {
        this.highContrast = highContrast;
    }

    public Boolean getLargeText() {
        return largeText;
    }

    public void setLargeText(Boolean largeText) {
        this.largeText = largeText;
    }

    public Boolean getNotifyWeather() {
        return notifyWeather;
    }

    public void setNotifyWeather(Boolean notifyWeather) {
        this.notifyWeather = notifyWeather;
    }

    public Boolean getNotifyAi() {
        return notifyAi;
    }

    public void setNotifyAi(Boolean notifyAi) {
        this.notifyAi = notifyAi;
    }

    public Boolean getNotifySystem() {
        return notifySystem;
    }

    public void setNotifySystem(Boolean notifySystem) {
        this.notifySystem = notifySystem;
    }
}
