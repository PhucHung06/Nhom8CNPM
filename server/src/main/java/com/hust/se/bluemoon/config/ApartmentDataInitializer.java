package com.hust.se.bluemoon.config;

import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Component
@Profile("!test")
@RequiredArgsConstructor
public class ApartmentDataInitializer implements ApplicationRunner {

    private static final String DEMO_PASSWORD = "BlueMoon@2026";

    private final ApartmentRepository apartmentRepository;
    private final HouseholdRepository householdRepository;
    private final ResidentRepository residentRepository;
    private final UserRepository userRepository;
    private final ParkingSlotRepository parkingSlotRepository;
    private final VehicleRepository vehicleRepository;
    private final ParkingContractRepository parkingContractRepository;
    private final FeeItemRepository feeItemRepository;
    private final VoluntaryContributionRepository contributionRepository;
    private final UtilityReadingRepository utilityReadingRepository;
    private final BillingCycleRepository billingCycleRepository;
    private final InvoiceRepository invoiceRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationRecipientRepository notificationRecipientRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    private record SeedMember(
            String fullName,
            LocalDate dob,
            String gender,
            String cccd,
            String relationship,
            ResidenceStatus residenceStatus) {}

    private record SeedHousehold(
            String apartmentCode,
            String headName,
            String headCccd,
            String phone,
            LocalDate moveInDate,
            LocalDate headDob,
            String headGender,
            ResidenceStatus headStatus,
            String username,
            String email,
            List<SeedMember> members) {}

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        // 0. Dọn sạch dữ liệu cũ của bản 7 tầng (P03xx - P05xx, PH07xx)
        cleanupLegacySevenFloorData();

        // A. Chuẩn hóa DEMO-RESIDENT-01 -> P0602 (tầng 6, 65.0 m²)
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

        // B. Khởi tạo đủ 144 phòng chuẩn 30 tầng
        List<Apartment> toCreate = new ArrayList<>();

        // Tầng 1: Kiot K0101 - K0104 (4 phòng x 60.0 m²)
        for (int r = 1; r <= 4; r++) {
            ensureApartment(toCreate, String.format("K01%02d", r), 1, 60.0);
        }

        // Tầng 2 - 5: Khối đế D0201 - D0504 (4 tầng x 4 lô = 16 lô x 90.0 m²)
        for (int f = 2; f <= 5; f++) {
            for (int r = 1; r <= 4; r++) {
                ensureApartment(toCreate, String.format("D%02d%02d", f, r), f, 90.0);
            }
        }

        // Tầng 6 - 29: Nhà ở P0601 - P2905 (24 tầng x 5 căn = 120 căn)
        double[] residentialAreas = {60.0, 65.0, 70.0, 75.0, 85.0};
        for (int f = 6; f <= 29; f++) {
            for (int r = 0; r < residentialAreas.length; r++) {
                ensureApartment(toCreate, String.format("P%02d%02d", f, r + 1), f, residentialAreas[r]);
            }
        }

        // Tầng 30: Penthouse PH3001 - PH3002 (2 căn x 175.0 m²)
        for (int r = 1; r <= 2; r++) {
            ensureApartment(toCreate, String.format("PH30%02d", r), 30, 175.0);
        }

        if (!toCreate.isEmpty()) {
            apartmentRepository.saveAll(toCreate);
            log.info("Đã khởi tạo {} phòng chuẩn của tòa nhà 30 tầng BlueMoon", toCreate.size());
        }

        // C. Seed dữ liệu ảo trải đều khắp tầng 6 -> 29 (idempotent)
        String encodedPwd = passwordEncoder.encode(DEMO_PASSWORD);
        seedMockHouseholds(encodedPwd);

        // Thêm thành viên cho hộ demo P0602 (resident_01 có sẵn từ V9)
        apartmentRepository.findByApartmentCodeAndIsDeletedFalse("P0602")
                .flatMap(apt -> householdRepository.findByApartmentIdAndStatusAndIsDeletedFalse(
                        apt.getId(), HouseholdStatus.ACTIVE))
                .ifPresent(hh -> createResidentIfMissing(hh, new SeedMember(
                        "Nguyễn Thị Hạnh", LocalDate.of(1992, 6, 15), "Nữ",
                        "001092009998", "Vợ", ResidenceStatus.THUONG_TRU)));

        // Thêm 2 tài khoản cư dân chờ duyệt (PENDING) để test luồng duyệt & gán hộ
        createPendingUserIfMissing("cudan_moi_01", "Ngô Hải Đăng", "dang.ngo@bluemoon.vn", "0909000101", encodedPwd);
        createPendingUserIfMissing("cudan_moi_02", "Phan Thảo Vy", "vy.phan@bluemoon.vn", "0909000102", encodedPwd);

        // D. Seed dữ liệu bãi đỗ xe mẫu (70.000đ xe máy / 1.200.000đ ô tô)
        seedMockParking();

        // E. Tạm tắt auto-seed đóng góp tự nguyện & hóa đơn/đợt thu để Admin tự thao tác
        // seedMockContributions();

        // F. Tạm tắt auto-seed chỉ số Điện / Nước / Internet mẫu
        // seedMockUtilities();

        // G. Tạm tắt auto-seed đợt thu & hóa đơn mẫu
        // seedMockBillingAndInvoices();

        // H. Seed thông báo & khiếu nại mẫu
        seedMockNotificationsAndComplaints();
    }

    private void cleanupLegacySevenFloorData() {
        List<Apartment> legacyApts = apartmentRepository.findAll().stream()
                .filter(a -> !Boolean.TRUE.equals(a.getIsDeleted()))
                .filter(a -> {
                    String code = a.getApartmentCode() != null ? a.getApartmentCode().toUpperCase() : "";
                    return code.matches("^P0[3-5]\\d{2}$") || code.matches("^PH07\\d{2}$");
                })
                .toList();

        if (legacyApts.isEmpty()) {
            return;
        }

        int cleanedHouseholds = 0;
        for (Apartment apt : legacyApts) {
            List<Household> households = householdRepository.findAll().stream()
                    .filter(h -> h.getApartment() != null && h.getApartment().getId().equals(apt.getId()))
                    .toList();

            for (Household h : households) {
                List<User> linkedUsers = userRepository.findByHouseholdIdAndIsDeletedFalse(h.getId());
                for (User u : linkedUsers) {
                    u.setHousehold(null);
                    String uname = u.getUsername() != null ? u.getUsername().toLowerCase() : "";
                    if (uname.startsWith("cudan_p03") || uname.startsWith("cudan_p04") || uname.startsWith("cudan_p05")) {
                        u.setEmail(null);
                        u.setIsActive(false);
                        u.setIsDeleted(true);
                    }
                    userRepository.save(u);
                }

                List<Resident> residents = residentRepository.findAll().stream()
                        .filter(r -> r.getHousehold() != null && r.getHousehold().getId().equals(h.getId()))
                        .filter(r -> !Boolean.TRUE.equals(r.getIsDeleted()))
                        .toList();
                for (Resident r : residents) {
                    r.setCccdNumber(null);
                    r.setIsActive(false);
                    r.setIsDeleted(true);
                    residentRepository.save(r);
                }

                h.setStatus(HouseholdStatus.MOVED_OUT);
                h.setIsDeleted(true);
                householdRepository.save(h);
                cleanedHouseholds++;
            }

            apt.setStatus(ApartmentStatus.AVAILABLE);
            apt.setIsDeleted(true);
            apartmentRepository.save(apt);
        }

        userRepository.flush();
        residentRepository.flush();
        householdRepository.flush();
        apartmentRepository.flush();

        log.info("Đã dọn sạch {} phòng cũ và {} hộ gia đình dư từ quy hoạch 7 tầng",
                legacyApts.size(), cleanedHouseholds);
    }

    private void ensureApartment(List<Apartment> toCreate, String code, int floor, double area) {
        Optional<Apartment> existing = apartmentRepository.findAll().stream()
                .filter(a -> code.equalsIgnoreCase(a.getApartmentCode()))
                .findFirst();
        if (existing.isPresent()) {
            Apartment apt = existing.get();
            if (Boolean.TRUE.equals(apt.getIsDeleted())) {
                apt.setIsDeleted(false);
                apt.setFloor(floor);
                apt.setArea(area);
                apartmentRepository.save(apt);
            }
            return;
        }
        toCreate.add(Apartment.builder()
                .apartmentCode(code)
                .floor(floor)
                .area(area)
                .status(ApartmentStatus.AVAILABLE)
                .isDeleted(false)
                .build());
    }

    private void seedMockHouseholds(String encodedPwd) {
        List<SeedHousehold> seeds = List.of(
                new SeedHousehold("P0601", "Đỗ Thành Công", "001084001009", "0901000601",
                        LocalDate.of(2026, 3, 22), LocalDate.of(1984, 4, 3), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p0601", "cong.do@bluemoon.vn",
                        List.of(
                                new SeedMember("Trịnh Kim Oanh", LocalDate.of(1986, 11, 17), "Nữ", "001086001019", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P0603", "Nguyễn Thị Lan Anh", "001088001002", "0901000603",
                        LocalDate.of(2026, 2, 5), LocalDate.of(1988, 5, 12), "Nữ", ResidenceStatus.THUONG_TRU,
                        "cudan_p0603", "lananh.nguyen@bluemoon.vn",
                        List.of(
                                new SeedMember("Phạm Quốc Dũng", LocalDate.of(1986, 11, 2), "Nam", "001086001012", "Chồng", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P0701", "Lê Hoàng Nam", "001091001003", "0901000701",
                        LocalDate.of(2026, 3, 1), LocalDate.of(1991, 2, 28), "Nam", ResidenceStatus.TAM_TRU,
                        "cudan_p0701", "nam.le@bluemoon.vn",
                        List.of()),
                new SeedHousehold("P0801", "Đặng Quang Huy", "001087001006", "0901000801",
                        LocalDate.of(2026, 5, 3), LocalDate.of(1987, 10, 8), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p0801", "huy.dang@bluemoon.vn",
                        List.of(
                                new SeedMember("Bùi Thanh Thảo", LocalDate.of(1989, 1, 30), "Nữ", "001089001016", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P0901", "Bùi Ngọc Ánh", "001093001008", "0901000901",
                        LocalDate.of(2026, 6, 1), LocalDate.of(1993, 12, 18), "Nữ", ResidenceStatus.TAM_TRU,
                        "cudan_p0901", "anh.bui@bluemoon.vn",
                        List.of(
                                new SeedMember("Bùi Minh Quân", LocalDate.of(1996, 7, 9), "Nam", "001096001018", "Em", ResidenceStatus.TAM_VANG))),
                new SeedHousehold("P1001", "Trần Minh Tuấn", "001085001001", "0901001001",
                        LocalDate.of(2026, 1, 10), LocalDate.of(1985, 3, 15), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p1001", "tuan.tran@bluemoon.vn",
                        List.of(
                                new SeedMember("Lê Thu Hà", LocalDate.of(1987, 7, 20), "Nữ", "001087001011", "Vợ", ResidenceStatus.THUONG_TRU),
                                new SeedMember("Trần Gia Bảo", LocalDate.of(2015, 9, 5), "Nam", "001215001021", "Con", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P1101", "Phạm Đức Hải", "001082001004", "0901001101",
                        LocalDate.of(2026, 1, 20), LocalDate.of(1982, 8, 19), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p1101", "hai.pham@bluemoon.vn",
                        List.of(
                                new SeedMember("Đỗ Minh Nguyệt", LocalDate.of(1984, 4, 10), "Nữ", "001084001014", "Vợ", ResidenceStatus.THUONG_TRU),
                                new SeedMember("Phạm Khánh Linh", LocalDate.of(2012, 12, 1), "Nữ", "001212001024", "Con", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P1201", "Vũ Thị Mai Phương", "001090001005", "0901001201",
                        LocalDate.of(2026, 4, 12), LocalDate.of(1990, 6, 25), "Nữ", ResidenceStatus.THUONG_TRU,
                        "cudan_p1201", "phuong.vu@bluemoon.vn",
                        List.of(
                                new SeedMember("Nguyễn Anh Khoa", LocalDate.of(2018, 3, 14), "Nam", "001218001015", "Con", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P1301", "Hoàng Văn Hùng", "001079001007", "0901001301",
                        LocalDate.of(2026, 2, 18), LocalDate.of(1979, 9, 11), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p1301", "hung.hoang@bluemoon.vn",
                        List.of(
                                new SeedMember("Ngô Thị Hương", LocalDate.of(1981, 5, 6), "Nữ", "001081001017", "Vợ", ResidenceStatus.THUONG_TRU),
                                new SeedMember("Hoàng Minh Đức", LocalDate.of(2008, 8, 22), "Nam", "001208001027", "Con", ResidenceStatus.TAM_VANG))),
                new SeedHousehold("P1401", "Nguyễn Đức Anh", "001089001401", "0901001401",
                        LocalDate.of(2026, 1, 15), LocalDate.of(1989, 5, 4), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p1401", "ducanh.nguyen@bluemoon.vn",
                        List.of(
                                new SeedMember("Lê Hồng Nhung", LocalDate.of(1991, 9, 12), "Nữ", "001091001411", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P1501", "Trương Quốc Bảo", "001083001501", "0901001501",
                        LocalDate.of(2026, 2, 2), LocalDate.of(1983, 1, 20), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p1501", "quocbao.truong@bluemoon.vn",
                        List.of(
                                new SeedMember("Phan Mỹ Linh", LocalDate.of(1985, 6, 8), "Nữ", "001085001511", "Vợ", ResidenceStatus.THUONG_TRU),
                                new SeedMember("Trương Minh Khôi", LocalDate.of(2014, 11, 25), "Nam", "001214001521", "Con", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P1601", "Lý Thị Thanh Hà", "001092001601", "0901001601",
                        LocalDate.of(2026, 3, 11), LocalDate.of(1992, 3, 17), "Nữ", ResidenceStatus.TAM_TRU,
                        "cudan_p1601", "thanhha.ly@bluemoon.vn",
                        List.of()),
                new SeedHousehold("P1701", "Đinh Văn Long", "001080001701", "0901001701",
                        LocalDate.of(2026, 1, 28), LocalDate.of(1980, 12, 9), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p1701", "vanlong.dinh@bluemoon.vn",
                        List.of(
                                new SeedMember("Nguyễn Thị Dung", LocalDate.of(1983, 2, 14), "Nữ", "001083001711", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P1801", "Võ Minh Triết", "001086001801", "0901001801",
                        LocalDate.of(2026, 4, 5), LocalDate.of(1986, 7, 30), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p1801", "minhtriet.vo@bluemoon.vn",
                        List.of(
                                new SeedMember("Trần Bảo Ngọc", LocalDate.of(1988, 10, 21), "Nữ", "001088001811", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P1901", "Hồ Thị Thu Trang", "001094001901", "0901001901",
                        LocalDate.of(2026, 5, 19), LocalDate.of(1994, 4, 2), "Nữ", ResidenceStatus.TAM_TRU,
                        "cudan_p1901", "thutrang.ho@bluemoon.vn",
                        List.of(
                                new SeedMember("Hồ Thị Kim Chi", LocalDate.of(1997, 8, 15), "Nữ", "001097001911", "Em", ResidenceStatus.TAM_TRU))),
                new SeedHousehold("P2001", "Dương Quang Minh", "001081002001", "0901002001",
                        LocalDate.of(2026, 2, 24), LocalDate.of(1981, 6, 11), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2001", "quangminh.duong@bluemoon.vn",
                        List.of(
                                new SeedMember("Lê Thị Hải Yến", LocalDate.of(1984, 9, 27), "Nữ", "001084002011", "Vợ", ResidenceStatus.THUONG_TRU),
                                new SeedMember("Dương Gia Hân", LocalDate.of(2016, 2, 5), "Nữ", "001216002021", "Con", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P2101", "Mai Văn Sơn", "001085002101", "0901002101",
                        LocalDate.of(2026, 3, 8), LocalDate.of(1985, 11, 3), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2101", "vanson.mai@bluemoon.vn",
                        List.of(
                                new SeedMember("Phạm Thị Ngọc", LocalDate.of(1987, 3, 19), "Nữ", "001087002111", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P2201", "Chu Thị Hồng Hạnh", "001090002201", "0901002201",
                        LocalDate.of(2026, 6, 10), LocalDate.of(1990, 8, 28), "Nữ", ResidenceStatus.THUONG_TRU,
                        "cudan_p2201", "honghanh.chu@bluemoon.vn",
                        List.of(
                                new SeedMember("Nguyễn Văn Thành", LocalDate.of(1988, 12, 12), "Nam", "001088002211", "Chồng", ResidenceStatus.TAM_VANG))),
                new SeedHousehold("P2301", "Đoàn Trọng Nghĩa", "001087002301", "0901002301",
                        LocalDate.of(2026, 1, 30), LocalDate.of(1987, 5, 16), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2301", "trongnghia.doan@bluemoon.vn",
                        List.of(
                                new SeedMember("Vũ Phương Thảo", LocalDate.of(1989, 7, 7), "Nữ", "001089002311", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P2401", "Kiều Văn Thắng", "001083002401", "0901002401",
                        LocalDate.of(2026, 4, 22), LocalDate.of(1983, 10, 5), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2401", "vanthang.kieu@bluemoon.vn",
                        List.of(
                                new SeedMember("Nguyễn Thu Thủy", LocalDate.of(1986, 1, 29), "Nữ", "001086002411", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P2501", "Tạ Quang Khải", "001088002501", "0901002501",
                        LocalDate.of(2026, 5, 14), LocalDate.of(1988, 2, 18), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2501", "quangkhai.ta@bluemoon.vn",
                        List.of(
                                new SeedMember("Đặng Ngọc Diệp", LocalDate.of(1990, 6, 22), "Nữ", "001090002511", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P2601", "Lương Thị Bích Ngọc", "001091002601", "0901002601",
                        LocalDate.of(2026, 3, 27), LocalDate.of(1991, 9, 9), "Nữ", ResidenceStatus.TAM_TRU,
                        "cudan_p2601", "bichngoc.luong@bluemoon.vn",
                        List.of()),
                new SeedHousehold("P2701", "Phùng Đức Toàn", "001084002701", "0901002701",
                        LocalDate.of(2026, 2, 11), LocalDate.of(1984, 3, 23), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2701", "ductoan.phung@bluemoon.vn",
                        List.of(
                                new SeedMember("Trịnh Thị Lan", LocalDate.of(1986, 12, 4), "Nữ", "001086002711", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P2801", "Nghiêm Xuân Tú", "001089002801", "0901002801",
                        LocalDate.of(2026, 4, 1), LocalDate.of(1989, 7, 14), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2801", "xuantu.nghiem@bluemoon.vn",
                        List.of(
                                new SeedMember("Nguyễn Khánh Vy", LocalDate.of(1991, 11, 20), "Nữ", "001091002811", "Vợ", ResidenceStatus.THUONG_TRU))),
                new SeedHousehold("P2901", "Trần Quốc Khánh", "001078002901", "0901002901",
                        LocalDate.of(2026, 1, 5), LocalDate.of(1978, 9, 2), "Nam", ResidenceStatus.THUONG_TRU,
                        "cudan_p2901", "quockhanh.tran@bluemoon.vn",
                        List.of(
                                new SeedMember("Lê Thanh Mai", LocalDate.of(1981, 4, 18), "Nữ", "001081002911", "Vợ", ResidenceStatus.THUONG_TRU),
                                new SeedMember("Trần Tuấn Anh", LocalDate.of(2005, 10, 10), "Nam", "001205002921", "Con", ResidenceStatus.THUONG_TRU)))
        );

        int createdHouseholds = 0;
        for (SeedHousehold s : seeds) {
            Optional<Apartment> aptOpt = apartmentRepository.findByApartmentCodeAndIsDeletedFalse(s.apartmentCode());
            if (aptOpt.isEmpty()) {
                continue;
            }
            Apartment apt = aptOpt.get();

            Household household = householdRepository
                    .findByApartmentIdAndStatusAndIsDeletedFalse(apt.getId(), HouseholdStatus.ACTIVE)
                    .orElse(null);

            if (household == null) {
                household = householdRepository.save(Household.builder()
                        .apartment(apt)
                        .headName(s.headName())
                        .headCccd(s.headCccd())
                        .phone(s.phone())
                        .moveInDate(s.moveInDate())
                        .status(HouseholdStatus.ACTIVE)
                        .isDeleted(false)
                        .build());
                apt.setStatus(ApartmentStatus.OCCUPIED);
                apartmentRepository.save(apt);
                createdHouseholds++;
            }

            createResidentIfMissing(household, new SeedMember(
                    s.headName(), s.headDob(), s.headGender(), s.headCccd(), "Chủ hộ", s.headStatus()));
            for (SeedMember m : s.members()) {
                createResidentIfMissing(household, m);
            }

            boolean userExists = userRepository.findAll().stream()
                    .anyMatch(u -> s.username().equalsIgnoreCase(u.getUsername())
                            || (u.getEmail() != null && s.email().equalsIgnoreCase(u.getEmail())));
            if (!userExists) {
                userRepository.save(User.builder()
                        .username(s.username())
                        .passwordHash(encodedPwd)
                        .fullName(s.headName())
                        .email(s.email())
                        .phone(s.phone())
                        .role(Role.RESIDENT)
                        .approvalStatus(ApprovalStatus.APPROVED)
                        .emailVerified(true)
                        .isActive(true)
                        .isDeleted(false)
                        .household(household)
                        .passwordChangedAt(LocalDateTime.now())
                        .forcePasswordChange(false)
                        .build());
            }
        }

        if (createdHouseholds > 0) {
            log.info("Đã seed {} hộ gia đình ảo cùng nhân khẩu và tài khoản cư dân (tầng 6–29)", createdHouseholds);
        }
    }

    private void createResidentIfMissing(Household household, SeedMember m) {
        boolean cccdExists = residentRepository.findAll().stream()
                .anyMatch(r -> r.getCccdNumber() != null && r.getCccdNumber().equals(m.cccd()));
        if (cccdExists) {
            return;
        }
        residentRepository.save(Resident.builder()
                .household(household)
                .fullName(m.fullName())
                .dob(m.dob())
                .gender(m.gender())
                .cccdNumber(m.cccd())
                .relationshipWithOwner(m.relationship())
                .residenceStatus(m.residenceStatus())
                .isActive(true)
                .isDeleted(false)
                .build());
    }

    private void createPendingUserIfMissing(
            String username, String fullName, String email, String phone, String encodedPwd) {
        if (userRepository.findByUsernameAndIsDeletedFalse(username).isPresent()
                || userRepository.existsByEmailAndIsDeletedFalse(email)) {
            return;
        }
        userRepository.save(User.builder()
                .username(username)
                .passwordHash(encodedPwd)
                .fullName(fullName)
                .email(email)
                .phone(phone)
                .role(Role.RESIDENT)
                .approvalStatus(ApprovalStatus.PENDING)
                .emailVerified(true)
                .isActive(true)
                .isDeleted(false)
                .household(null)
                .passwordChangedAt(LocalDateTime.now())
                .forcePasswordChange(false)
                .build());
    }

    private void seedMockParking() {
        for (int i = 1; i <= 10; i++) {
            String code = String.format("B1-M%02d", i);
            if (parkingSlotRepository.findBySlotCodeIgnoreCase(code).isEmpty()) {
                parkingSlotRepository.save(ParkingSlot.builder()
                        .slotCode(code)
                        .zone("B1")
                        .vehicleType(VehicleType.MOTORBIKE)
                        .status(ParkingSlotStatus.EMPTY)
                        .monthlyFee(new BigDecimal("70000.00"))
                        .isDeleted(false)
                        .build());
            }
        }
        for (int i = 1; i <= 6; i++) {
            String code = String.format("B1-C%02d", i);
            if (parkingSlotRepository.findBySlotCodeIgnoreCase(code).isEmpty()) {
                parkingSlotRepository.save(ParkingSlot.builder()
                        .slotCode(code)
                        .zone("B1")
                        .vehicleType(VehicleType.CAR)
                        .status(ParkingSlotStatus.EMPTY)
                        .monthlyFee(new BigDecimal("1200000.00"))
                        .isDeleted(false)
                        .build());
            }
        }

        seedVehicleAndContract("P0601", "29A-60111", VehicleType.CAR, "Toyota Camry", "Đen", "B1-C01", new BigDecimal("1200000.00"));
        seedVehicleAndContract("P0601", "29P1-60101", VehicleType.MOTORBIKE, "Honda SH", "Trắng", "B1-M01", new BigDecimal("70000.00"));
        seedVehicleAndContract("P0602", "29P1-60201", VehicleType.MOTORBIKE, "Honda Vision", "Đỏ", "B1-M02", new BigDecimal("70000.00"));
        seedVehicleAndContract("P0701", "30E-70122", VehicleType.CAR, "Mazda CX-5", "Xám", "B1-C02", new BigDecimal("1200000.00"));
        seedVehicleAndContract("P1001", "29P1-10011", VehicleType.MOTORBIKE, "Honda AirBlade", "Xanh", "B1-M03", new BigDecimal("70000.00"));
        seedVehicleAndContract("P1501", "30H-15011", VehicleType.CAR, "Hyundai Tucson", "Trắng", "B1-C03", new BigDecimal("1200000.00"));
        seedVehicleAndContract("P2001", "29P1-20011", VehicleType.MOTORBIKE, "Yamaha Grande", "Bạc", "B1-M04", new BigDecimal("70000.00"));
    }

    private void seedVehicleAndContract(
            String apartmentCode,
            String plate,
            VehicleType type,
            String brandModel,
            String color,
            String slotCode,
            BigDecimal fee) {
        if (vehicleRepository.findByLicensePlateIgnoreCase(plate).isPresent()) {
            return;
        }
        Optional<Household> hhOpt = apartmentRepository.findByApartmentCodeAndIsDeletedFalse(apartmentCode)
                .flatMap(apt -> householdRepository.findByApartmentIdAndStatusAndIsDeletedFalse(
                        apt.getId(), HouseholdStatus.ACTIVE));
        Optional<ParkingSlot> slotOpt = parkingSlotRepository.findBySlotCodeIgnoreCase(slotCode);
        if (hhOpt.isEmpty() || slotOpt.isEmpty()) {
            return;
        }
        ParkingSlot slot = slotOpt.get();
        if (slot.getStatus() != ParkingSlotStatus.EMPTY) {
            return;
        }
        Household hh = hhOpt.get();
        Vehicle vehicle = vehicleRepository.save(Vehicle.builder()
                .household(hh)
                .licensePlate(plate)
                .vehicleType(type)
                .brandModel(brandModel)
                .color(color)
                .status(VehicleStatus.ACTIVE)
                .isDeleted(false)
                .build());
        slot.setStatus(ParkingSlotStatus.OCCUPIED);
        parkingSlotRepository.save(slot);
        parkingContractRepository.save(ParkingContract.builder()
                .vehicle(vehicle)
                .parkingSlot(slot)
                .household(hh)
                .startDate(LocalDate.of(2026, 1, 1))
                .monthlyFee(fee)
                .status(ParkingContractStatus.ACTIVE)
                .isDeleted(false)
                .build());
    }

    private void seedMockContributions() {
        if (contributionRepository.count() > 0) {
            return;
        }
        List<FeeItem> funds = feeItemRepository
                .findByFeeTypeAndIsActiveTrueAndIsDeletedFalseOrderByIdAsc(FeeType.VOLUNTARY);
        if (funds.isEmpty()) {
            return;
        }
        User admin = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN && !Boolean.TRUE.equals(u.getIsDeleted()))
                .findFirst()
                .orElse(null);

        String[] aptCodes = {"P0601", "P0602", "P0701", "P1001", "P1501", "P2001"};
        BigDecimal[] amounts = {
                new BigDecimal("200000.00"),
                new BigDecimal("100000.00"),
                new BigDecimal("150000.00"),
                new BigDecimal("300000.00"),
                new BigDecimal("200000.00"),
                new BigDecimal("500000.00")
        };

        int created = 0;
        for (int i = 0; i < aptCodes.length; i++) {
            Optional<Household> hhOpt = apartmentRepository.findByApartmentCodeAndIsDeletedFalse(aptCodes[i])
                    .flatMap(apt -> householdRepository.findByApartmentIdAndStatusAndIsDeletedFalse(
                            apt.getId(), HouseholdStatus.ACTIVE));
            if (hhOpt.isEmpty()) {
                continue;
            }
            FeeItem fund = funds.get(i % funds.size());
            contributionRepository.save(VoluntaryContribution.builder()
                    .feeItem(fund)
                    .household(hhOpt.get())
                    .amount(amounts[i])
                    .contributionDate(LocalDate.of(2026, 12, 10 + i))
                    .campaignPeriod("2026-12")
                    .paymentMethod(i % 2 == 0 ? "CASH" : "TRANSFER")
                    .collectedBy(admin)
                    .note("Đóng góp đợt cuối năm")
                    .isDeleted(false)
                    .build());
            created++;
        }
        if (created > 0) {
            log.info("Đã seed {} bản ghi đóng góp tự nguyện mẫu", created);
        }
    }

    private void seedMockUtilities() {
        // Dọn chỉ số cũ thuộc hộ đã soft-delete (VD: P0301 từ bản 7 tầng)
        for (UtilityReading r : utilityReadingRepository.findAll()) {
            if (!Boolean.TRUE.equals(r.getIsDeleted())
                    && r.getHousehold() != null
                    && Boolean.TRUE.equals(r.getHousehold().getIsDeleted())) {
                r.setIsDeleted(true);
                utilityReadingRepository.save(r);
            }
        }

        List<Household> activeHouseholds = householdRepository.findActiveHouseholdsWithApartment()
                .stream()
                .sorted(Comparator.comparing(h -> h.getApartment().getApartmentCode()))
                .limit(12)
                .toList();

        BigDecimal elecPrice = new BigDecimal("3500.00");
        BigDecimal waterPrice = new BigDecimal("15000.00");
        BigDecimal internetPrice = new BigDecimal("250000.00");
        String[] periods = {"2026-11", "2026-12"};
        int created = 0;

        for (int i = 0; i < activeHouseholds.size(); i++) {
            Household hh = activeHouseholds.get(i);
            for (int p = 0; p < periods.length; p++) {
                String period = periods[p];

                if (utilityReadingRepository.findByHouseholdIdAndBillingPeriodAndServiceType(
                        hh.getId(), period, UtilityServiceType.ELECTRICITY).isEmpty()) {
                    BigDecimal oldIdx = BigDecimal.valueOf(1000L + i * 120L + p * (180 + (i % 5) * 35));
                    BigDecimal usage = BigDecimal.valueOf(180 + (i % 5) * 35 + p * 15);
                    BigDecimal newIdx = oldIdx.add(usage);
                    utilityReadingRepository.save(UtilityReading.builder()
                            .household(hh)
                            .billingPeriod(period)
                            .serviceType(UtilityServiceType.ELECTRICITY)
                            .oldIndex(oldIdx.setScale(2, RoundingMode.HALF_UP))
                            .newIndex(newIdx.setScale(2, RoundingMode.HALF_UP))
                            .usageAmount(usage.setScale(2, RoundingMode.HALF_UP))
                            .unitPrice(elecPrice)
                            .totalAmount(usage.multiply(elecPrice).setScale(2, RoundingMode.HALF_UP))
                            .isDeleted(false)
                            .build());
                    created++;
                }

                if (utilityReadingRepository.findByHouseholdIdAndBillingPeriodAndServiceType(
                        hh.getId(), period, UtilityServiceType.WATER).isEmpty()) {
                    BigDecimal oldIdx = BigDecimal.valueOf(100L + i * 15L + p * (12 + (i % 4) * 3));
                    BigDecimal usage = BigDecimal.valueOf(12 + (i % 4) * 3 + p * 2);
                    BigDecimal newIdx = oldIdx.add(usage);
                    utilityReadingRepository.save(UtilityReading.builder()
                            .household(hh)
                            .billingPeriod(period)
                            .serviceType(UtilityServiceType.WATER)
                            .oldIndex(oldIdx.setScale(2, RoundingMode.HALF_UP))
                            .newIndex(newIdx.setScale(2, RoundingMode.HALF_UP))
                            .usageAmount(usage.setScale(2, RoundingMode.HALF_UP))
                            .unitPrice(waterPrice)
                            .totalAmount(usage.multiply(waterPrice).setScale(2, RoundingMode.HALF_UP))
                            .isDeleted(false)
                            .build());
                    created++;
                }

                if (utilityReadingRepository.findByHouseholdIdAndBillingPeriodAndServiceType(
                        hh.getId(), period, UtilityServiceType.INTERNET).isEmpty()) {
                    utilityReadingRepository.save(UtilityReading.builder()
                            .household(hh)
                            .billingPeriod(period)
                            .serviceType(UtilityServiceType.INTERNET)
                            .oldIndex(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP))
                            .newIndex(BigDecimal.ONE.setScale(2, RoundingMode.HALF_UP))
                            .usageAmount(BigDecimal.ONE.setScale(2, RoundingMode.HALF_UP))
                            .unitPrice(internetPrice)
                            .totalAmount(internetPrice)
                            .isDeleted(false)
                            .build());
                    created++;
                }
            }
        }

        if (created > 0) {
            log.info("Đã seed {} bản ghi chỉ số Điện/Nước/Internet mẫu", created);
        }
    }

    private void seedMockBillingAndInvoices() {
        User admin = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN && !Boolean.TRUE.equals(u.getIsDeleted()))
                .findFirst()
                .orElse(null);
        if (admin == null) {
            return;
        }

        BillingCycle cycleNov = billingCycleRepository.findByBillingPeriodAndIsDeletedFalse("2026-11")
                .orElseGet(() -> billingCycleRepository.save(BillingCycle.builder()
                        .cycleName("Đợt thu tháng 11/2026")
                        .billingPeriod("2026-11")
                        .dueDate(LocalDate.of(2026, 11, 25))
                        .status(BillingCycleStatus.CLOSED)
                        .closedAt(LocalDateTime.of(2026, 11, 30, 17, 0))
                        .createdBy(admin)
                        .isDeleted(false)
                        .build()));

        BillingCycle cycleDec = billingCycleRepository.findByBillingPeriodAndIsDeletedFalse("2026-12")
                .orElseGet(() -> billingCycleRepository.save(BillingCycle.builder()
                        .cycleName("Đợt thu tháng 12/2026")
                        .billingPeriod("2026-12")
                        .dueDate(LocalDate.of(2026, 12, 30))
                        .status(BillingCycleStatus.OPEN)
                        .createdBy(admin)
                        .isDeleted(false)
                        .build()));

        List<Household> targetHouseholds = householdRepository.findActiveHouseholdsWithApartment()
                .stream()
                .sorted(Comparator.comparing(h -> h.getApartment().getApartmentCode()))
                .limit(12)
                .toList();
        List<FeeItem> mandatoryFees = feeItemRepository
                .findByFeeTypeAndIsActiveTrueAndIsDeletedFalseOrderByIdAsc(FeeType.MANDATORY);

        int createdInvoices = 0;
        createdInvoices += seedInvoicesForCycle(cycleNov, targetHouseholds, mandatoryFees, admin, true);
        createdInvoices += seedInvoicesForCycle(cycleDec, targetHouseholds, mandatoryFees, admin, false);
        if (createdInvoices > 0) {
            log.info("Đã seed {} hóa đơn mẫu cho kỳ 2026-11 và 2026-12", createdInvoices);
        }
    }

    private int seedInvoicesForCycle(
            BillingCycle cycle,
            List<Household> households,
            List<FeeItem> mandatoryFees,
            User admin,
            boolean isNov) {
        int created = 0;
        for (int i = 0; i < households.size(); i++) {
            Household hh = households.get(i);
            if (invoiceRepository.existsByHouseholdIdAndBillingPeriodAndIsDeletedFalse(
                    hh.getId(), cycle.getBillingPeriod())) {
                continue;
            }

            long residentCount = residentRepository.countByHouseholdIdAndIsDeletedFalseAndIsActiveTrue(hh.getId());
            double area = hh.getApartment().getArea();

            Invoice invoice = Invoice.builder()
                    .invoiceCode("INV-" + cycle.getBillingPeriod().replace("-", "") + "-" + String.format("%04d", hh.getId()))
                    .billingCycle(cycle)
                    .household(hh)
                    .billingPeriod(cycle.getBillingPeriod())
                    .status(InvoiceStatus.UNPAID)
                    .isDeleted(false)
                    .items(new ArrayList<>())
                    .build();

            BigDecimal serviceTotal = BigDecimal.ZERO;
            for (FeeItem fee : mandatoryFees) {
                BigDecimal qty = switch (fee.getUnit()) {
                    case M2 -> BigDecimal.valueOf(area).setScale(2, RoundingMode.HALF_UP);
                    case PERSON -> BigDecimal.valueOf(residentCount).setScale(2, RoundingMode.HALF_UP);
                    case HOUSEHOLD -> BigDecimal.ONE.setScale(2, RoundingMode.HALF_UP);
                };
                BigDecimal amount = fee.getUnitPrice().multiply(qty).setScale(2, RoundingMode.HALF_UP);
                invoice.getItems().add(InvoiceItem.builder()
                        .invoice(invoice)
                        .itemName(fee.getFeeName())
                        .itemType(InvoiceItemType.FEE)
                        .quantity(qty)
                        .unit(fee.getUnit().name())
                        .unitPrice(fee.getUnitPrice().setScale(2, RoundingMode.HALF_UP))
                        .amount(amount)
                        .build());
                serviceTotal = serviceTotal.add(amount);
            }

            BigDecimal utilityTotal = BigDecimal.ZERO;
            List<UtilityReading> readings = utilityReadingRepository
                    .findByHouseholdIdAndBillingPeriodAndIsDeletedFalseOrderByServiceTypeAsc(
                            hh.getId(), cycle.getBillingPeriod());
            for (UtilityReading r : readings) {
                String name = switch (r.getServiceType()) {
                    case ELECTRICITY -> "Tiền điện sinh hoạt";
                    case WATER -> "Tiền nước sinh hoạt";
                    case INTERNET -> "Cước Internet";
                };
                String unit = switch (r.getServiceType()) {
                    case ELECTRICITY -> "KWH";
                    case WATER -> "M3";
                    case INTERNET -> "MONTH";
                };
                invoice.getItems().add(InvoiceItem.builder()
                        .invoice(invoice)
                        .itemName(name)
                        .itemType(InvoiceItemType.UTILITY)
                        .quantity(r.getUsageAmount().setScale(2, RoundingMode.HALF_UP))
                        .unit(unit)
                        .unitPrice(r.getUnitPrice().setScale(2, RoundingMode.HALF_UP))
                        .amount(r.getTotalAmount().setScale(2, RoundingMode.HALF_UP))
                        .build());
                utilityTotal = utilityTotal.add(r.getTotalAmount());
            }

            BigDecimal parkingTotal = BigDecimal.ZERO;
            List<ParkingContract> contracts = parkingContractRepository
                    .findByHouseholdIdAndStatusWithDetails(hh.getId(), ParkingContractStatus.ACTIVE);
            for (ParkingContract pc : contracts) {
                BigDecimal fee = pc.getMonthlyFee() != null ? pc.getMonthlyFee() : BigDecimal.ZERO;
                String label = pc.getVehicle().getVehicleType() == VehicleType.CAR ? "ô tô" : "xe máy";
                invoice.getItems().add(InvoiceItem.builder()
                        .invoice(invoice)
                        .itemName("Phí gửi " + label + " (" + pc.getVehicle().getLicensePlate() + ")")
                        .itemType(InvoiceItemType.PARKING)
                        .quantity(BigDecimal.ONE.setScale(2, RoundingMode.HALF_UP))
                        .unit("MONTH")
                        .unitPrice(fee.setScale(2, RoundingMode.HALF_UP))
                        .amount(fee.setScale(2, RoundingMode.HALF_UP))
                        .build());
                parkingTotal = parkingTotal.add(fee);
            }

            invoice.setServiceFeeTotal(serviceTotal.setScale(2, RoundingMode.HALF_UP));
            invoice.setUtilityFeeTotal(utilityTotal.setScale(2, RoundingMode.HALF_UP));
            invoice.setParkingFeeTotal(parkingTotal.setScale(2, RoundingMode.HALF_UP));
            invoice.setTotalAmount(serviceTotal.add(utilityTotal).add(parkingTotal).setScale(2, RoundingMode.HALF_UP));

            boolean markPaid = isNov ? (i < 10) : (i < 5);
            if (markPaid) {
                invoice.setStatus(InvoiceStatus.PAID);
                invoice.setPaymentMethod(i % 2 == 0 ? PaymentMethod.CASH : PaymentMethod.VNPAY);
                invoice.setPaidAt(isNov
                        ? LocalDateTime.of(2026, 11, 15 + (i % 10), 10, 0)
                        : LocalDateTime.of(2026, 12, 12 + (i % 8), 14, 30));
                invoice.setCollectedBy(admin);
                invoice.setNote("Thu tiền đúng hạn");
            }

            invoiceRepository.save(invoice);
            created++;
        }
        return created;
    }

    private void seedMockNotificationsAndComplaints() {
        User admin = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.ADMIN && !Boolean.TRUE.equals(u.getIsDeleted()))
                .findFirst()
                .orElse(null);
        if (admin == null) {
            return;
        }

        if (notificationRepository.count() == 0) {
            List<User> residents = userRepository.findAll().stream()
                    .filter(u -> u.getRole() == Role.RESIDENT
                            && u.getApprovalStatus() == ApprovalStatus.APPROVED
                            && !Boolean.TRUE.equals(u.getIsDeleted())
                            && u.getHousehold() != null)
                    .toList();

            saveNotificationWithRecipients(admin, residents,
                    "Thông báo thu phí định kỳ tháng 12/2026",
                    "Kính gửi Quý cư dân BlueMoon,\nBan Quản lý trân trọng thông báo các khoản phí dịch vụ, điện, nước, Internet và gửi xe tháng 12/2026 đã được phát hành. Quý cư dân vui lòng thanh toán trước ngày 30/12/2026.",
                    NotificationScope.ALL, null);

            saveNotificationWithRecipients(admin, residents,
                    "Lịch bảo trì thang máy định kỳ cuối năm",
                    "Ban Quản lý sẽ tiến hành kiểm tra và bảo trì hệ thống thang máy từ 08:30 đến 11:30 ngày 26/12/2026. Mong Quý cư dân thông cảm vì sự bất tiện này.",
                    NotificationScope.ALL, null);

            saveNotificationWithRecipients(admin, residents,
                    "Vệ sinh hành lang và kiểm tra PCCC tầng 6",
                    "Đội kỹ thuật sẽ kiểm tra đầu báo khói và vệ sinh hành lang khu vực tầng 6 vào sáng thứ Bảy tuần này (09:00).",
                    NotificationScope.FLOOR, "6");

            saveNotificationWithRecipients(admin, residents,
                    "Nhắc nhở gia hạn thẻ gửi xe ô tô",
                    "Ban Quản lý kính mời chủ hộ căn P0601 xuống quầy lễ tân xác nhận gia hạn thẻ gửi xe ô tô B1-C01 cho năm 2027.",
                    NotificationScope.HOUSEHOLD, "P0601");

            log.info("Đã seed 4 thông báo mẫu kèm danh sách người nhận");
        }

        if (complaintRepository.count() == 0) {
            seedComplaintIfPresent("P0601", "CP-202612-0001", ComplaintCategory.TECHNICAL,
                    "Đèn hành lang gần P0601 bị nhấp nháy",
                    "Đèn LED khu vực sảnh thang máy tầng 6 bị nhấp nháy liên tục từ tối qua, nhờ Ban Quản lý kiểm tra thay thế.",
                    ComplaintStatus.PENDING, null, null);
            seedComplaintIfPresent("P0602", "CP-202612-0002", ComplaintCategory.SECURITY,
                    "Cổng quẹt thẻ hầm B1 nhận chậm",
                    "Vào giờ cao điểm sáng nay cổng hầm B1 mất khoảng 10 giây mới nhận thẻ xe máy.",
                    ComplaintStatus.IN_PROGRESS,
                    "Đội kỹ thuật đã tiếp nhận và đang kiểm tra đầu đọc thẻ hầm B1.", admin);
            seedComplaintIfPresent("P0701", "CP-202612-0003", ComplaintCategory.OTHER,
                    "Tiếng ồn thi công quá giờ quy định",
                    "Phòng bên cạnh khoan tường sau 19:00 tối thứ Ba, ảnh hưởng sinh hoạt gia đình.",
                    ComplaintStatus.RESOLVED,
                    "Ban Quản lý đã làm việc và nhắc nhở đội thi công tuân thủ khung giờ 08:00–17:30.", admin);
            log.info("Đã seed 3 phiếu khiếu nại mẫu");
        }
    }

    private void saveNotificationWithRecipients(
            User admin,
            List<User> allResidents,
            String title,
            String content,
            NotificationScope scope,
            String targetValue) {
        Notification saved = notificationRepository.save(Notification.builder()
                .title(title)
                .content(content)
                .scope(scope)
                .targetValue(targetValue)
                .createdBy(admin)
                .isDeleted(false)
                .build());

        List<User> targets = allResidents.stream()
                .filter(u -> {
                    if (scope == NotificationScope.ALL) return true;
                    if (scope == NotificationScope.FLOOR) {
                        return String.valueOf(u.getHousehold().getApartment().getFloor()).equals(targetValue);
                    }
                    return u.getHousehold().getApartment().getApartmentCode().equalsIgnoreCase(targetValue);
                })
                .toList();

        for (int i = 0; i < targets.size(); i++) {
            boolean read = i % 2 == 0;
            notificationRecipientRepository.save(NotificationRecipient.builder()
                    .notification(saved)
                    .user(targets.get(i))
                    .isRead(read)
                    .readAt(read ? LocalDateTime.now().minusHours(i + 1L) : null)
                    .build());
        }
    }

    private void seedComplaintIfPresent(
            String aptCode,
            String ticketCode,
            ComplaintCategory category,
            String title,
            String description,
            ComplaintStatus status,
            String adminResponse,
            User resolvedBy) {
        Optional<Household> hhOpt = apartmentRepository.findByApartmentCodeAndIsDeletedFalse(aptCode)
                .flatMap(apt -> householdRepository.findByApartmentIdAndStatusAndIsDeletedFalse(
                        apt.getId(), HouseholdStatus.ACTIVE));
        if (hhOpt.isEmpty()) {
            return;
        }
        Household hh = hhOpt.get();
        Optional<User> submitter = userRepository.findByHouseholdIdAndIsDeletedFalse(hh.getId()).stream().findFirst();
        if (submitter.isEmpty()) {
            return;
        }
        complaintRepository.save(Complaint.builder()
                .ticketCode(ticketCode)
                .household(hh)
                .submittedBy(submitter.get())
                .category(category)
                .title(title)
                .description(description)
                .status(status)
                .adminResponse(adminResponse)
                .resolvedBy(resolvedBy)
                .resolvedAt(status == ComplaintStatus.RESOLVED ? LocalDateTime.now().minusDays(1) : null)
                .isDeleted(false)
                .build());
    }
}
