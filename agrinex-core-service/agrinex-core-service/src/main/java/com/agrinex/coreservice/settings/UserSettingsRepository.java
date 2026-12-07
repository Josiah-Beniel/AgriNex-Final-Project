package com.agrinex.coreservice.settings;

import org.springframework.data.repository.CrudRepository;

import java.util.Optional;

public interface UserSettingsRepository extends CrudRepository<UserSettings, Long> {
    Optional<UserSettings> findByUserId(Long userId);
}
