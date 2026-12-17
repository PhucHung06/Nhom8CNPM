package com.hust.se.bluemoon.config;

import com.hust.se.bluemoon.entity.Apartment;
import com.hust.se.bluemoon.entity.ApartmentStatus;
import com.hust.se.bluemoon.repository.ApartmentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Slf4j
@Component
@RequiredArgsConstructor
public class ApartmentDataInitializer implements ApplicationRunner {

    private final ApartmentRepository apartmentRepository;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // 1. Chuyển DEMO-RESIDENT-01 (đang ở tầng 1) lên đúng P0602 (tầng 6)
        Optional<Apartment> demoApt = apartmentRepository
                .findByApartmentCodeAndIsDeletedFalse("DEMO-RESIDENT-01");
        if (demoApt.isPresent() && !apartmentRepository.existsByApartmentCode("P0602")) {
            Apartment apt = demoApt.get();
            apt.setApartmentCode("P0602");
            apt.setFloor(6);
            apt.setArea(65.0);
            apartmentRepository.save(apt);
            log.info("Đã chuẩn hóa DEMO-RESIDENT-01 -> P0602 (Tầng 6, 65.0 m²)");
        }

        // 2. Tự động bổ sung các phòng còn thiếu trong tổng số 144 phòng chuẩn
        List<Apartment> toCreate = new ArrayList<>();

        // Tầng 1: Kiot K0101 - K0106 (6 phòng x 60.0 m²)
        for (int r = 1; r <= 6; r++) {
            addIfMissing(toCreate, String.format("K01%02d", r), 1, 60.0);
        }

        // Tầng 2 - 5: Khối đế D0201 - D0504 (4 tầng x 4 lô x 90.0 m² = 16 lô)
        for (int f = 2; f <= 5; f++) {
            for (int r = 1; r <= 4; r++) {
                addIfMissing(toCreate, String.format("D%02d%02d", f, r), f, 90.0);
            }
        }

        // Tầng 6 - 29: Nhà ở P0601 - P2905 (24 tầng x 5 căn = 120 căn)
        double[] residentialAreas = {60.0, 65.0, 70.0, 75.0, 85.0};
        for (int f = 6; f <= 29; f++) {
            for (int r = 0; r < residentialAreas.length; r++) {
                addIfMissing(toCreate, String.format("P%02d%02d", f, r + 1), f, residentialAreas[r]);
            }
        }

        // Tầng 30: Penthouse PH3001 - PH3002 (2 căn x 175.0 m²)
        for (int r = 1; r <= 2; r++) {
            addIfMissing(toCreate, String.format("PH30%02d", r), 30, 175.0);
        }

        if (!toCreate.isEmpty()) {
            apartmentRepository.saveAll(toCreate);
            log.info("Đã tự động khởi tạo {} phòng chuẩn của chung cư BlueMoon", toCreate.size());
        }
    }

    private void addIfMissing(List<Apartment> list, String code, int floor, double area) {
        if (apartmentRepository.existsByApartmentCode(code)) {
            return;
        }
        list.add(Apartment.builder()
                .apartmentCode(code)
                .floor(floor)
                .area(area)
                .status(ApartmentStatus.AVAILABLE)
                .isDeleted(false)
                .build());
    }
}