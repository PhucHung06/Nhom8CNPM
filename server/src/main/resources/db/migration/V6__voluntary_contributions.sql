-- ============================================================
-- SPRINT 2 (US-006 / PB-006): QUẢN LÝ KHOẢN THU TỰ NGUYỆN
-- Ghi nhận đóng góp tự nguyện theo hộ (cho phép 0đ) & khóa sửa khi đã thu
-- ============================================================

CREATE TABLE IF NOT EXISTS voluntary_contributions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fee_item_id INT NOT NULL,
    household_id INT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL DEFAULT 0.00 CHECK (amount >= 0),
    contribution_date DATE NOT NULL,
    payment_method VARCHAR(20) NOT NULL DEFAULT 'CASH', -- CASH / VNPAY
    collected_by INT NULL,
    note VARCHAR(500) NULL,
    is_deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_voluntary_fee_item FOREIGN KEY (fee_item_id) REFERENCES fee_items(id),
    CONSTRAINT fk_voluntary_household FOREIGN KEY (household_id) REFERENCES households(id),
    CONSTRAINT fk_voluntary_collector FOREIGN KEY (collected_by) REFERENCES users(id),
    UNIQUE KEY uq_voluntary_fee_household (fee_item_id, household_id),
    INDEX idx_voluntary_fee (fee_item_id, is_deleted),
    INDEX idx_voluntary_household (household_id, is_deleted)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
