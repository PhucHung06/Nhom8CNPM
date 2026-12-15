-- Align existing databases with PasswordHistory.id (Long) and the original V2 definition.
ALTER TABLE password_histories
    MODIFY COLUMN id BIGINT NOT NULL AUTO_INCREMENT;
