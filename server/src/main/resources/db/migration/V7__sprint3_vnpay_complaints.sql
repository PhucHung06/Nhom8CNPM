CREATE TABLE IF NOT EXISTS payment_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    invoice_id INT NOT NULL,
    txn_ref VARCHAR(64) NOT NULL UNIQUE,
    amount DECIMAL(15, 2) NOT NULL,
    vnp_transaction_no VARCHAR(64) NULL,
    vnp_response_code VARCHAR(10) NULL,
    bank_code VARCHAR(30) NULL,
    pay_date VARCHAR(20) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    raw_query TEXT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_payment_txn_invoice FOREIGN KEY (invoice_id) REFERENCES invoices(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_payment_txn_invoice ON payment_transactions(invoice_id);
CREATE INDEX idx_payment_txn_status ON payment_transactions(status);

CREATE TABLE IF NOT EXISTS complaints (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_code VARCHAR(32) NOT NULL UNIQUE,
    household_id INT NOT NULL,
    submitted_by INT NOT NULL,
    category VARCHAR(30) NOT NULL DEFAULT 'OTHER',
    title VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    image_path VARCHAR(255) NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    admin_response TEXT NULL,
    resolved_by INT NULL,
    resolved_at TIMESTAMP NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_complaint_household FOREIGN KEY (household_id) REFERENCES households(id),
    CONSTRAINT fk_complaint_submitted_by FOREIGN KEY (submitted_by) REFERENCES users(id),
    CONSTRAINT fk_complaint_resolved_by FOREIGN KEY (resolved_by) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE INDEX idx_complaints_household ON complaints(household_id);
CREATE INDEX idx_complaints_status ON complaints(status);