-- AgriNex AI Backend Schema (MySQL 8)

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'FARMER',
    preferred_language VARCHAR(5) NOT NULL DEFAULT 'en',
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS otp_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    otp_code VARCHAR(10) NOT NULL,
    purpose VARCHAR(30) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    consumed BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_otp_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS farms (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    farm_name VARCHAR(150) NOT NULL,
    village VARCHAR(120),
    district VARCHAR(120) NOT NULL,
    state VARCHAR(120) NOT NULL DEFAULT 'Tamil Nadu',
    country VARCHAR(80) NOT NULL DEFAULT 'India',
    latitude DOUBLE,
    longitude DOUBLE,
    area_acres DECIMAL(10,2) NOT NULL DEFAULT 0,
    primary_crop VARCHAR(60) NOT NULL DEFAULT 'Paddy',
    soil_type VARCHAR(60),
    irrigation_type VARCHAR(60),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_farm_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS crop_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farm_id BIGINT NOT NULL,

    current_crop VARCHAR(100) NOT NULL,
    previous_crop VARCHAR(100),
    next_crop VARCHAR(100),
    crop_variety VARCHAR(100),
    crop_season VARCHAR(50),

    sowing_date DATE,
    harvest_date DATE,
    crop_duration INT,

    expected_yield DECIMAL(10,2),
    actual_yield DECIMAL(10,2),
    yield_unit VARCHAR(50),

    seed_source VARCHAR(150),
    seed_treatment VARCHAR(150),
    seed_rate VARCHAR(100),
    spacing VARCHAR(100),
    germination VARCHAR(50),

    intercrop VARCHAR(100),
    cultivation_method VARCHAR(150),
    market_destination VARCHAR(150),

    remarks VARCHAR(1000),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_crop_history_farm
        FOREIGN KEY (farm_id)
        REFERENCES farms(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS yield_predictions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farm_id BIGINT NOT NULL,
    period_label VARCHAR(20) NOT NULL,
    actual_yield DECIMAL(10,2),
    predicted_yield DECIMAL(10,2) NOT NULL,
    rainfall_mm DECIMAL(10,2),
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_yield_farm
        FOREIGN KEY (farm_id)
        REFERENCES farms(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS risk_assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farm_id BIGINT NOT NULL,
    risk_type VARCHAR(30) NOT NULL,
    risk_score DECIMAL(5,2) NOT NULL,
    confidence DECIMAL(5,2) NOT NULL,
    description VARCHAR(500),
    assessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_risk_farm
        FOREIGN KEY (farm_id)
        REFERENCES farms(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS districts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    state VARCHAR(120) NOT NULL DEFAULT 'Tamil Nadu',
    total_farms INT NOT NULL DEFAULT 0,
    avg_yield_index DECIMAL(5,2) NOT NULL DEFAULT 0,
    avg_risk_score DECIMAL(5,2) NOT NULL DEFAULT 0,
    active_advisories INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS twin_simulations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farm_id BIGINT NOT NULL,
    crop VARCHAR(60) NOT NULL,
    rainfall_pct DECIMAL(5,2) NOT NULL,
    fertilizer_pct DECIMAL(5,2) NOT NULL,
    irrigation_pct DECIMAL(5,2) NOT NULL,
    predicted_yield DECIMAL(10,2) NOT NULL,
    predicted_profit DECIMAL(12,2) NOT NULL,
    risk_score DECIMAL(5,2) NOT NULL,
    confidence DECIMAL(5,2) NOT NULL,
    ai_narrative VARCHAR(1000),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_simulation_farm
        FOREIGN KEY (farm_id)
        REFERENCES farms(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    farm_id BIGINT NULL,
    role VARCHAR(10) NOT NULL,
    language VARCHAR(5) NOT NULL DEFAULT 'en',
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_chat_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_chat_farm
        FOREIGN KEY (farm_id)
        REFERENCES farms(id)
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    category VARCHAR(30) NOT NULL,
    tone VARCHAR(20) NOT NULL DEFAULT 'info',
    title VARCHAR(150) NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notification_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    theme VARCHAR(20) NOT NULL DEFAULT 'system',
    language VARCHAR(5) NOT NULL DEFAULT 'en',
    high_contrast BOOLEAN NOT NULL DEFAULT FALSE,
    large_text BOOLEAN NOT NULL DEFAULT FALSE,
    notify_weather BOOLEAN NOT NULL DEFAULT TRUE,
    notify_ai BOOLEAN NOT NULL DEFAULT TRUE,
    notify_system BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_settings_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS crop_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    farm_id BIGINT NOT NULL,

    current_crop VARCHAR(100) NOT NULL,
    previous_crop VARCHAR(100),
    next_crop VARCHAR(100),
    crop_variety VARCHAR(100),
    crop_season VARCHAR(50),

    sowing_date DATE,
    harvest_date DATE,
    crop_duration INT,

    expected_yield DECIMAL(10,2),
    actual_yield DECIMAL(10,2),
    yield_unit VARCHAR(50),

    seed_source VARCHAR(150),
    seed_treatment VARCHAR(150),
    seed_rate VARCHAR(100),
    spacing VARCHAR(100),
    germination VARCHAR(50),

    intercrop VARCHAR(100),
    cultivation_method VARCHAR(150),
    market_destination VARCHAR(150),

    remarks VARCHAR(1000),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_crop_history_farm
        FOREIGN KEY (farm_id)
        REFERENCES farms(id)
        ON DELETE CASCADE
);

