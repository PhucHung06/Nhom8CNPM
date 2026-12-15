CREATE TABLE IF NOT EXISTS system_configs (
    config_key VARCHAR(100) PRIMARY KEY,
    config_value VARCHAR(500) NOT NULL,
    description VARCHAR(255) NULL,
    updated_by INT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_system_config_updated_by FOREIGN KEY (updated_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO system_configs (config_key, config_value, description) VALUES
    ('BUILDING_NAME', 'Chung cư BlueMoon', 'Tên tòa nhà hiển thị trên biên lai và báo cáo'),
    ('DEFAULT_ELECTRICITY_PRICE', '3500', 'Đơn giá điện mặc định (VNĐ/kWh)'),
    ('DEFAULT_WATER_PRICE', '15000', 'Đơn giá nước mặc định (VNĐ/m3)'),
    ('DEFAULT_INTERNET_PRICE', '200000', 'Đơn giá Internet mặc định (VNĐ/tháng)'),
    ('PARKING_MOTORBIKE_FEE', '70000', 'Phí gửi xe máy mặc định (VNĐ/tháng)'),
    ('PARKING_CAR_FEE', '1200000', 'Phí gửi ô tô mặc định (VNĐ/tháng)')
ON DUPLICATE KEY UPDATE config_value = VALUES(config_value);

CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);
CREATE INDEX idx_audit_logs_action_table ON audit_logs(action_name, target_table);
CREATE INDEX idx_invoices_period_status ON invoices(billing_period, status);