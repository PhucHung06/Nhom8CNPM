-- ============================================================
-- BTL ALIGNMENT: ĐÓNG GÓP TỰ NGUYỆN & PHÍ GỬI XE TRONG HÓA ĐƠN
-- ============================================================

-- 1. Bảng ghi nhận đóng góp tự nguyện theo từng đợt / từng hộ
CREATE TABLE IF NOT EXISTS voluntary_contributions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fee_item_id INT NOT NULL,
    household_id INT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL CHECK (amount > 0),
    contribution_date DATE NOT NULL,
    campaign_period VARCHAR(7) NOT NULL, -- YYYY-MM
    payment_method VARCHAR(20) NOT NULL DEFAULT 'CASH', -- CASH / VNPAY / TRANSFER
    collected_by INT NULL,
    note VARCHAR(500) NULL,
    is_deleted TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_vc_fee_item FOREIGN KEY (fee_item_id) REFERENCES fee_items(id),
    CONSTRAINT fk_vc_household FOREIGN KEY (household_id) REFERENCES households(id),
    CONSTRAINT fk_vc_collector FOREIGN KEY (collected_by) REFERENCES users(id),
    INDEX idx_vc_fee_period (fee_item_id, campaign_period, is_deleted),
    INDEX idx_vc_household (household_id, is_deleted)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 2. Bổ sung cột tổng phí gửi xe trong hóa đơn định kỳ
ALTER TABLE invoices
    ADD COLUMN parking_fee_total DECIMAL(15, 2) NOT NULL DEFAULT 0.00;

-- 3. Bổ sung các quỹ đóng góp tự nguyện theo đề bài BTL (nếu chưa tồn tại)
INSERT INTO fee_items (fee_name, fee_type, unit_price, unit, description, is_active, is_deleted)
VALUES
('Quỹ biển đảo', 'VOLUNTARY', 0.00, 'HOUSEHOLD', 'Khoản đóng góp tự nguyện hướng về biển đảo', 1, 0),
('Quỹ từ thiện', 'VOLUNTARY', 0.00, 'HOUSEHOLD', 'Khoản đóng góp tự nguyện từ thiện', 1, 0),
('Quỹ khuyến học', 'VOLUNTARY', 0.00, 'HOUSEHOLD', 'Khoản đóng góp tự nguyện khuyến học', 1, 0)
ON DUPLICATE KEY UPDATE id = id;
