-- Gigvorax MySQL schema — REFERENCE ONLY.
--
-- In local dev, Hibernate creates/updates these tables automatically
-- (spring.jpa.hibernate.ddl-auto=update in application-local.properties),
-- so you do NOT need to run this file to get started. It exists so you can
-- review the shape of the database without reading every @Entity class,
-- and as a starting point if you later switch to Flyway/Liquibase
-- migrations and set ddl-auto=validate instead.
--
-- Run manually only if you want to pre-create the schema by hand:
--   mysql -u root -p gigvorax < db/schema.sql

CREATE DATABASE IF NOT EXISTS gigvorax CHARACTER SET utf8mb4;
USE gigvorax;

CREATE TABLE IF NOT EXISTS users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(255) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password        VARCHAR(255),               -- null for OAuth2-only accounts
    role            VARCHAR(20)  NOT NULL,       -- CLIENT | PERFORMER | ADMIN
    provider        VARCHAR(20)  NOT NULL DEFAULT 'LOCAL', -- LOCAL | GOOGLE | FACEBOOK
    avatar_url      VARCHAR(500),
    enabled         BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS performer_profiles (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL UNIQUE,
    stage_name      VARCHAR(255) NOT NULL,
    category        VARCHAR(100) NOT NULL,       -- DJ, Band, Solo Artist, ...
    location        VARCHAR(255),
    bio             TEXT,
    price_from      DECIMAL(10,2),
    verified        BOOLEAN      NOT NULL DEFAULT FALSE,
    profile_views   BIGINT       NOT NULL DEFAULT 0,
    tags            VARCHAR(500),                -- comma-separated for the MVP
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_performer_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS bookings (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    client_id       BIGINT NOT NULL,
    performer_id    BIGINT NOT NULL,
    event_type      VARCHAR(255) NOT NULL,
    event_date      DATE NOT NULL,
    event_time      TIME,
    venue           VARCHAR(500),
    notes           TEXT,
    amount          DECIMAL(10,2),
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING|CONFIRMED|DECLINED|CANCELLED|COMPLETED
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_booking_client FOREIGN KEY (client_id) REFERENCES users(id),
    CONSTRAINT fk_booking_performer FOREIGN KEY (performer_id) REFERENCES performer_profiles(id)
);

CREATE TABLE IF NOT EXISTS messages (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    thread_id       VARCHAR(64) NOT NULL,        -- "<lowerUserId>_<higherUserId>"
    sender_id       BIGINT NOT NULL,
    recipient_id    BIGINT NOT NULL,
    body            TEXT NOT NULL,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    sent_at         TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_message_sender FOREIGN KEY (sender_id) REFERENCES users(id),
    CONSTRAINT fk_message_recipient FOREIGN KEY (recipient_id) REFERENCES users(id),
    INDEX idx_messages_thread (thread_id)
);

CREATE TABLE IF NOT EXISTS reviews (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id      BIGINT NOT NULL UNIQUE,
    performer_id    BIGINT NOT NULL,
    client_id       BIGINT NOT NULL,
    rating          INT NOT NULL,                -- 1-5
    text            TEXT,
    created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_review_booking FOREIGN KEY (booking_id) REFERENCES bookings(id),
    CONSTRAINT fk_review_performer FOREIGN KEY (performer_id) REFERENCES performer_profiles(id),
    CONSTRAINT fk_review_client FOREIGN KEY (client_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS payments (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id          BIGINT NOT NULL UNIQUE,
    amount               DECIMAL(10,2) NOT NULL,
    is_deposit           BOOLEAN NOT NULL DEFAULT TRUE,
    status               VARCHAR(20) NOT NULL DEFAULT 'PENDING', -- PENDING|PAID|REFUNDED|FAILED
    provider_reference   VARCHAR(255),
    created_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)
);
