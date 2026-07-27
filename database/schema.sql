-- ============================================================
--  Emergency Connect — MySQL schema
--  Run:  mysql -u root -p < database/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS emergency_connect
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE emergency_connect;

-- ── Users ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id             INT AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(120)  NOT NULL,
  email          VARCHAR(190)  NOT NULL UNIQUE,
  phone          VARCHAR(20)   NOT NULL UNIQUE,
  password       VARCHAR(255)  NOT NULL,               -- bcrypt hash
  blood_group    VARCHAR(5)    DEFAULT NULL,
  address        VARCHAR(255)  DEFAULT NULL,
  medical_notes  TEXT          DEFAULT NULL,
  role           ENUM('user','admin') NOT NULL DEFAULT 'user',
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                 ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- ── Emergency contacts (max 5 per user, enforced in API) ────
CREATE TABLE IF NOT EXISTS emergency_contacts (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  user_id   INT          NOT NULL,
  name      VARCHAR(120) NOT NULL,
  relation  VARCHAR(50)  NOT NULL,
  phone     VARCHAR(20)  NOT NULL,
  email     VARCHAR(190) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_contacts_user (user_id)
) ENGINE=InnoDB;

-- ── Emergency alerts ────────────────────────────────────────
CREATE TABLE IF NOT EXISTS emergency_alerts (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT           NOT NULL,
  latitude   DECIMAL(10,7) NOT NULL,
  longitude  DECIMAL(10,7) NOT NULL,
  status     ENUM('pending','sent','failed') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_alerts_user_date (user_id, created_at)
) ENGINE=InnoDB;

-- ── Hospitals (optional local cache of frequently used ones) ─
CREATE TABLE IF NOT EXISTS hospitals (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  osm_id    BIGINT        DEFAULT NULL,
  name      VARCHAR(190)  NOT NULL,
  latitude  DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  address   VARCHAR(255)  DEFAULT NULL,
  phone     VARCHAR(30)   DEFAULT NULL
) ENGINE=InnoDB;

-- ── Activity logs ───────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT         NOT NULL,
  action     VARCHAR(60) NOT NULL,       -- LOGIN / REGISTER / SOS_TRIGGERED / …
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_logs_user (user_id)
) ENGINE=InnoDB;

-- ── Notification logs ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS notification_logs (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  user_id      INT NOT NULL,
  alert_id     INT DEFAULT NULL,
  email_status ENUM('sent','failed') NOT NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id)  REFERENCES users(id)            ON DELETE CASCADE,
  FOREIGN KEY (alert_id) REFERENCES emergency_alerts(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ── Contact form messages ───────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(120) NOT NULL,
  email      VARCHAR(190) NOT NULL,
  message    TEXT         NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ── Seed: admin account ─────────────────────────────────────
-- Email:    tejasbandhekar288@gmail.com
-- Password: Admin@1234   (bcrypt hash below, cost 12)
INSERT INTO users (name, email, phone, password, role)
SELECT 'System Admin', 'tejasbandhekar288@gmail.com', '9730331061',
       '$2b$12$TVyEANok/wzwNKgk7TTBQuT5SyvWiQqmjzFZg.clTMYEIq4ST/bMS', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'tejasbandhekar288@gmail.com');
