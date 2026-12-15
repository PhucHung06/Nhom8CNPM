-- Keep the documented resident demo account usable for household-scoped flows.
INSERT INTO apartments (apartment_code, floor, area, status, is_deleted)
SELECT 'DEMO-RESIDENT-01', 1, 65.0, 'OCCUPIED', 0
WHERE NOT EXISTS (
    SELECT 1 FROM apartments WHERE apartment_code = 'DEMO-RESIDENT-01'
);

SET @demo_apartment_id = (
    SELECT id FROM apartments WHERE apartment_code = 'DEMO-RESIDENT-01' LIMIT 1
);

INSERT INTO households (
    apartment_id, head_name, head_cccd, phone, move_in_date, status, is_deleted
)
SELECT
    @demo_apartment_id, 'Nguyễn Văn Cư Dân', '001090009999', '0912345678',
    CURRENT_DATE, 'ACTIVE', 0
WHERE @demo_apartment_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM households
      WHERE apartment_id = @demo_apartment_id
        AND head_cccd = '001090009999'
        AND is_deleted = 0
  )
  AND NOT EXISTS (
      SELECT 1 FROM households
      WHERE apartment_id = @demo_apartment_id AND status = 'ACTIVE' AND is_deleted = 0
  );

SET @demo_household_id = (
    SELECT id FROM households
    WHERE apartment_id = @demo_apartment_id
      AND head_cccd = '001090009999'
      AND is_deleted = 0
    ORDER BY id DESC LIMIT 1
);

INSERT INTO residents (
    household_id, full_name, dob, gender, cccd_number,
    relationship_with_owner, residence_status, is_active, is_deleted
)
SELECT
    @demo_household_id, 'Nguyễn Văn Cư Dân', '1990-01-01', 'Nam', '001090009999',
    'Chủ hộ', 'THUONG_TRU', 1, 0
WHERE @demo_household_id IS NOT NULL
  AND NOT EXISTS (
      SELECT 1 FROM residents WHERE cccd_number = '001090009999'
  );

UPDATE users
SET household_id = @demo_household_id
WHERE username = 'resident_01'
  AND is_deleted = 0
  AND household_id IS NULL
  AND @demo_household_id IS NOT NULL;

UPDATE apartments a
JOIN households h ON h.apartment_id = a.id
SET a.status = 'OCCUPIED'
WHERE a.id = @demo_apartment_id
  AND h.head_cccd = '001090009999'
  AND h.status = 'ACTIVE'
  AND h.is_deleted = 0;
