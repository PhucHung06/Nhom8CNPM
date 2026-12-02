-- ============================================================
-- SPRINT 3 (PB-011 & PB-012): PHƯƠNG TIỆN, BÃI ĐỖ XE & THÔNG BÁO CƯ DÂN
-- ============================================================

-- 1. Phương tiện cư dân (PB-011)
CREATE TABLE IF NOT EXISTS vehicles (
    id INT AUTO_INCREMENT PRIMARY KEY,
    household_id INT NOT NULL,
    license_plate VARCHAR(20) NOT NULL UNIQUE,
    vehicle_type VARCHAR(20) NOT NULL, -- MOTORBIKE / CAR / BICYCLE
    brand_model VARCHAR(100) NULL,
    color VARCHAR(40) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE / CANCELLED
    is_deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vehicle_household FOREIGN KEY (household_id) REFERENCES households(id),
    INDEX idx_vehicles_household (household_id, is_deleted)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Danh mục lốt đỗ xe (PB-011)
CREATE TABLE IF NOT EXISTS parking_slots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    slot_code VARCHAR(20) NOT NULL UNIQUE,
    zone VARCHAR(30) NOT NULL,
    vehicle_type VARCHAR(20) NOT NULL, -- MOTORBIKE / CAR / BICYCLE
    status VARCHAR(20) NOT NULL DEFAULT 'EMPTY', -- EMPTY / OCCUPIED
    monthly_fee DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (monthly_fee >= 0),
    is_deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_parking_slots_type_status (vehicle_type, status, is_deleted)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 3. Hợp đồng thuê lốt đỗ xe (PB-011)
CREATE TABLE IF NOT EXISTS parking_contracts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    vehicle_id INT NOT NULL,
    parking_slot_id INT NOT NULL,
    household_id INT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NULL,
    monthly_fee DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (monthly_fee >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE', -- ACTIVE / TERMINATED
    is_deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_contract_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    CONSTRAINT fk_contract_slot FOREIGN KEY (parking_slot_id) REFERENCES parking_slots(id),
    CONSTRAINT fk_contract_household FOREIGN KEY (household_id) REFERENCES households(id),
    INDEX idx_parking_contracts_household (household_id, status, is_deleted),
    INDEX idx_parking_contracts_slot (parking_slot_id, status)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 4. Thông báo BQL gửi cư dân (PB-012)
CREATE TABLE IF NOT EXISTS notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    scope VARCHAR(20) NOT NULL DEFAULT 'ALL', -- ALL / FLOOR / HOUSEHOLD
    target_value VARCHAR(50) NULL,
    created_by INT NOT NULL,
    is_deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notification_creator FOREIGN KEY (created_by) REFERENCES users(id),
    INDEX idx_notifications_scope_created (scope, created_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 5. Danh sách người nhận & trạng thái đã đọc (PB-012)
CREATE TABLE IF NOT EXISTS notification_recipients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    notification_id INT NOT NULL,
    user_id INT NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    read_at DATETIME NULL,
    CONSTRAINT fk_recipient_notification FOREIGN KEY (notification_id) REFERENCES notifications(id) ON DELETE CASCADE,
    CONSTRAINT fk_recipient_user FOREIGN KEY (user_id) REFERENCES users(id),
    UNIQUE KEY uq_notification_recipient (notification_id, user_id),
    INDEX idx_notification_recipients_user_read (user_id, is_read)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
