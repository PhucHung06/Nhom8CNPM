USE bluemoon_db;

-- 1. Chuẩn hóa 3 bản ghi cũ đang bị lệch tầng (giữ nguyên ID để không lỗi khóa ngoại)
UPDATE apartments SET apartment_code = 'K0101', floor = 1, area = 60.0 WHERE apartment_code = 'DEMO-RESIDENT-01';
UPDATE apartments SET apartment_code = 'P0601', floor = 6, area = 65.0 WHERE apartment_code = 'A1-1206';
UPDATE apartments SET apartment_code = 'P0602', floor = 6, area = 70.0 WHERE apartment_code = 'A1-306';

-- 2. Sinh dữ liệu chuẩn cho Kiot (Tầng 1), 24 tầng nhà ở (Tầng 6-29) và Penthouse (Tầng 30)
DELIMITER $$

DROP PROCEDURE IF EXISTS seed_bluemoon_apartments$$
CREATE PROCEDURE seed_bluemoon_apartments()
BEGIN
    DECLARE f INT DEFAULT 6;
    DECLARE k INT DEFAULT 2;

    -- Bổ sung Kiot tầng 1: K0102 -> K0106
    WHILE k <= 6 DO
        INSERT IGNORE INTO apartments (apartment_code, floor, area, status, is_deleted)
        VALUES (CONCAT('K010', k), 1, 60.0, 'AVAILABLE', 0);
        SET k = k + 1;
    END WHILE;

    -- Bổ sung 4 tầng đế (Tầng 2 -> 5): mỗi tầng 4 lô D0201..D0504
    SET f = 2;
    WHILE f <= 5 DO
        INSERT IGNORE INTO apartments (apartment_code, floor, area, status, is_deleted) VALUES
            (CONCAT('D', LPAD(f, 2, '0'), '01'), f, 90.0, 'AVAILABLE', 0),
            (CONCAT('D', LPAD(f, 2, '0'), '02'), f, 90.0, 'AVAILABLE', 0),
            (CONCAT('D', LPAD(f, 2, '0'), '03'), f, 90.0, 'AVAILABLE', 0),
            (CONCAT('D', LPAD(f, 2, '0'), '04'), f, 90.0, 'AVAILABLE', 0);
        SET f = f + 1;
    END WHILE;

    -- Bổ sung 24 tầng nhà ở (Tầng 6 -> 29): mỗi tầng 5 căn (60, 65, 70, 75, 85 m2 = 355 m2/sàn)
    SET f = 6;
    WHILE f <= 29 DO
        INSERT IGNORE INTO apartments (apartment_code, floor, area, status, is_deleted) VALUES
            (CONCAT('P', LPAD(f, 2, '0'), '01'), f, 60.0, 'AVAILABLE', 0),
            (CONCAT('P', LPAD(f, 2, '0'), '02'), f, 65.0, 'AVAILABLE', 0),
            (CONCAT('P', LPAD(f, 2, '0'), '03'), f, 70.0, 'AVAILABLE', 0),
            (CONCAT('P', LPAD(f, 2, '0'), '04'), f, 75.0, 'AVAILABLE', 0),
            (CONCAT('P', LPAD(f, 2, '0'), '05'), f, 85.0, 'AVAILABLE', 0);
        SET f = f + 1;
    END WHILE;

    -- Bổ sung tầng 30 Penthouse: PH3001, PH3002
    INSERT IGNORE INTO apartments (apartment_code, floor, area, status, is_deleted) VALUES
        ('PH3001', 30, 175.0, 'AVAILABLE', 0),
        ('PH3002', 30, 175.0, 'AVAILABLE', 0);
END$$

DELIMITER ;

CALL seed_bluemoon_apartments();
DROP PROCEDURE IF EXISTS seed_bluemoon_apartments;