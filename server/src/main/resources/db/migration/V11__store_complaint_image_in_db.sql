-- Persist complaint attachment bytes in DB so Render ephemeral disk restarts do not break images,
-- and scrub any previously logged plaintext passwords from audit_logs.
ALTER TABLE complaints
    ADD COLUMN image_data LONGBLOB NULL,
    ADD COLUMN image_content_type VARCHAR(50) NULL;

UPDATE audit_logs
SET details = 'Executed: changePassword (sensitive fields masked)'
WHERE action_name = 'CHANGE_PASSWORD'
  AND (details LIKE '%oldPassword=%' OR details LIKE '%newPassword=%');
