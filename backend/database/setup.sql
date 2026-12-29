-- Ny databas. Se backend/README.md för migrationer av befintliga tabeller.
SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS annons_plattform CHARACTER SET utf8mb4;

USE annons_plattform;

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    auth0_id VARCHAR(450) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ads (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    category VARCHAR(100) NOT NULL,
    image_url VARCHAR(2083),
    status ENUM('aktiv', 'inaktiv', 'såld', 'utkast', 'väntar_betalning') NOT NULL DEFAULT 'utkast',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payments (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    -- ad_id följer den levande annonsen. Originalnumret sparas vid betalningstillfället.
    ad_id INT UNSIGNED NULL,
    original_ad_id INT UNSIGNED NOT NULL DEFAULT (ad_id),
    stripe_session_id VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    status ENUM('pågående', 'avslutad', 'misslyckad') NOT NULL DEFAULT 'pågående',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_ad FOREIGN KEY (ad_id) REFERENCES ads(id) ON DELETE SET NULL
) ENGINE=InnoDB;

SELECT * FROM users;
SELECT * FROM ads;
