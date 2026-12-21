package com.hust.se.bluemoon;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.*;
import com.hust.se.bluemoon.service.ComplaintService;
import com.hust.se.bluemoon.service.ReportExportService;
import com.hust.se.bluemoon.service.VnPayService;
import com.hust.se.bluemoon.util.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.*;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class BugFixesVerificationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private JwtTokenProvider jwtTokenProvider;
    @Autowired private ComplaintService complaintService;
    @Autowired private UserRepository userRepository;
    @Autowired private ApartmentRepository apartmentRepository;
    @Autowired private HouseholdRepository householdRepository;
    @Autowired private BillingCycleRepository billingCycleRepository;
    @Autowired private InvoiceRepository invoiceRepository;
    @Autowired private ParkingSlotRepository parkingSlotRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private ParkingContractRepository parkingContractRepository;

    @Test
    void bug1_reportExportShouldBeThreadSafeUnderConcurrency() throws Exception {
        Apartment apt = Apartment.builder()
                .apartmentCode("BF-101")
                .floor(10)
                .area(75.0)
                .status(ApartmentStatus.OCCUPIED)
                .build();
        Household hh = Household.builder()
                .apartment(apt)
                .headName("Chủ hộ BF-101")
                .build();
        InvoiceItem item = InvoiceItem.builder()
                .itemName("Phí quản lý")
                .itemType(InvoiceItemType.FEE)
                .quantity(new BigDecimal("75"))
                .unit("m2")
                .unitPrice(new BigDecimal("7000"))
                .amount(new BigDecimal("525000"))
                .build();
        Invoice inv = Invoice.builder()
                .id(1)
                .invoiceCode("INV-BF-001")
                .household(hh)
                .billingPeriod("2026-12")
                .serviceFeeTotal(new BigDecimal("525000.00"))
                .utilityFeeTotal(new BigDecimal("150000.00"))
                .totalAmount(new BigDecimal("675000.00"))
                .status(InvoiceStatus.PAID)
                .paymentMethod(PaymentMethod.CASH)
                .items(List.of(item))
                .build();

        InvoiceRepository mockRepo = Mockito.mock(InvoiceRepository.class);
        Mockito.when(mockRepo.searchInvoices(null, "2026-12", null, null)).thenReturn(List.of(inv));
        Mockito.when(mockRepo.findDetailById(1)).thenReturn(Optional.of(inv));
        ReportExportService service = new ReportExportService(mockRepo);

        ExecutorService pool = Executors.newFixedThreadPool(8);
        try {
            List<Callable<byte[]>> tasks = new ArrayList<>();
            for (int i = 0; i < 16; i++) {
                tasks.add(() -> service.exportInvoicesExcel("2026-12", null));
                tasks.add(() -> service.exportInvoicesPdf("2026-12", null));
                tasks.add(() -> service.exportInvoiceReceiptPdf(1));
            }
            List<Future<byte[]>> futures = pool.invokeAll(tasks);
            for (Future<byte[]> f : futures) {
                byte[] bytes = f.get(15, TimeUnit.SECONDS);
                assertThat(bytes).isNotEmpty();
            }
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    @Transactional
    void bug2_vnpayShouldExtractFirstIpFromXForwardedForHeader() throws Exception {
        User admin = saveUser("bf_admin_2", Role.ADMIN, null);
        Household hh = saveHousehold("BF-102");
        User resident = saveUser("bf_res_2", Role.RESIDENT, hh);
        String residentToken = tokenOf(resident);

        BillingCycle cycle = billingCycleRepository.save(BillingCycle.builder()
                .cycleName("BF Cycle 2")
                .billingPeriod("2026-11")
                .dueDate(LocalDate.of(2026, 11, 25))
                .status(BillingCycleStatus.OPEN)
                .createdBy(admin)
                .isDeleted(false)
                .build());
        Invoice invoice = invoiceRepository.save(Invoice.builder()
                .invoiceCode("INV-BF-002")
                .billingCycle(cycle)
                .household(hh)
                .billingPeriod("2026-11")
                .totalAmount(new BigDecimal("420000.00"))
                .status(InvoiceStatus.UNPAID)
                .isDeleted(false)
                .build());

        MvcResult res = mockMvc.perform(post("/api/resident/invoices/" + invoice.getId() + "/vnpay-url")
                        .header("Authorization", "Bearer " + residentToken)
                        .header("X-Forwarded-For", "203.0.113.10, 10.0.0.1, 172.16.0.5"))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        String paymentUrl = json.get("paymentUrl").asText();
        assertThat(paymentUrl).contains("vnp_IpAddr=203.0.113.10");
        assertThat(paymentUrl).doesNotContain("10.0.0.1");
    }

    @Test
    void bug3_vnpayShouldRejectRequestsWhenSecretIsMissing() {
        VnPayService unconfigured = new VnPayService(invoiceRepository, null);
        ReflectionTestUtils.setField(unconfigured, "tmnCode", "");
        ReflectionTestUtils.setField(unconfigured, "hashSecret", "");

        assertThatThrownBy(() -> unconfigured.createPaymentUrlForResident(1, 1, "127.0.0.1"))
                .isInstanceOf(BusinessException.class);
        assertThat(unconfigured.processIpn(Map.of("vnp_SecureHash", "abc")).get("RspCode")).isEqualTo("97");
    }

    @Test
    @Transactional
    void bug4And5_complaintsShouldGenerateSequentialCodesValidateMagicBytesAndBlockPathTraversal() throws Exception {
        Household hh = saveHousehold("BF-103");
        User resident = saveUser("bf_res_3", Role.RESIDENT, hh);
        String residentToken = tokenOf(resident);

        // 1. Spoofed file (text bytes with image/jpeg Content-Type) -> 400 Bad Request
        MockMultipartFile fakeJpg = new MockMultipartFile(
                "image", "evil.jpg", "image/jpeg",
                "<script>alert(1)</script>".getBytes(StandardCharsets.UTF_8));
        mockMvc.perform(multipart("/api/resident/complaints")
                        .file(fakeJpg)
                        .param("category", "TECHNICAL")
                        .param("title", "Thử tải tệp giả mạo")
                        .param("description", "Mô tả sự cố dài trên mười ký tự để test bảo mật upload")
                        .header("Authorization", "Bearer " + residentToken))
                .andExpect(status().isBadRequest());

        // 2. Valid PNG magic bytes -> 201 Created + unique sequential ticket codes
        byte[] validPng = new byte[] {
                (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D
        };
        byte[] validJpg = new byte[] {
                (byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x00, 0x10
        };
        byte[] validWebp = new byte[] {
                'R', 'I', 'F', 'F', 0x24, 0x00, 0x00, 0x00, 'W', 'E', 'B', 'P'
        };

        MockMultipartFile pngFile = new MockMultipartFile("image", "photo.png", "image/png", validPng);
        MockMultipartFile jpgFile = new MockMultipartFile("image", "photo.jpg", "image/jpeg", validJpg);
        MockMultipartFile webpFile = new MockMultipartFile("image", "photo.webp", "image/webp", validWebp);

        Set<String> ticketCodes = new LinkedHashSet<>();
        String pngImageUrl = null;
        for (MockMultipartFile file : List.of(pngFile, jpgFile, webpFile)) {
            MvcResult created = mockMvc.perform(multipart("/api/resident/complaints")
                            .file(file)
                            .param("category", "TECHNICAL")
                            .param("title", "Sự cố hợp lệ " + file.getOriginalFilename())
                            .param("description", "Nội dung mô tả chi tiết sự cố đủ dài trên mười ký tự")
                            .header("Authorization", "Bearer " + residentToken))
                    .andExpect(status().isCreated())
                    .andReturn();
            JsonNode body = objectMapper.readTree(created.getResponse().getContentAsString());
            ticketCodes.add(body.get("ticketCode").asText());
            if (pngImageUrl == null) {
                pngImageUrl = body.get("imageUrl").asText();
            }
        }
        assertThat(ticketCodes).hasSize(3);
        assertThat(pngImageUrl).startsWith("/api/complaints/attachments/").endsWith(".png");

        // Download uploaded PNG succeeds
        mockMvc.perform(get(pngImageUrl))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.IMAGE_PNG));

        // 3. Path traversal in loadAttachment -> BusinessException (400)
        assertThatThrownBy(() -> complaintService.loadAttachment("../application.yml"))
                .isInstanceOf(BusinessException.class);
        assertThatThrownBy(() -> complaintService.loadAttachment("."))
                .isInstanceOf(BusinessException.class);
    }

    @Test
    @Transactional
    void bug6_parkingSlotShouldBlockVehicleTypeChangeWhenOccupied() throws Exception {
        User admin = saveUser("bf_admin_6", Role.ADMIN, null);
        String adminToken = tokenOf(admin);
        Household hh = saveHousehold("BF-106");
        User resident = saveUser("bf_res_6", Role.RESIDENT, hh);
        String residentToken = tokenOf(resident);

        ParkingSlot occupiedSlot = parkingSlotRepository.save(ParkingSlot.builder()
                .slotCode("B1-BF01")
                .zone("B1")
                .vehicleType(VehicleType.CAR)
                .status(ParkingSlotStatus.OCCUPIED)
                .monthlyFee(new BigDecimal("1200000.00"))
                .isDeleted(false)
                .build());
        Vehicle vehicle = vehicleRepository.save(Vehicle.builder()
                .household(hh)
                .licensePlate("30A-88899")
                .vehicleType(VehicleType.CAR)
                .status(VehicleStatus.ACTIVE)
                .isDeleted(false)
                .build());
        parkingContractRepository.save(ParkingContract.builder()
                .vehicle(vehicle)
                .parkingSlot(occupiedSlot)
                .household(hh)
                .startDate(LocalDate.now())
                .monthlyFee(new BigDecimal("1200000.00"))
                .status(ParkingContractStatus.ACTIVE)
                .isDeleted(false)
                .build());

        // Attempt to change vehicleType on OCCUPIED slot -> 409 Conflict
        mockMvc.perform(put("/api/parking/slots/" + occupiedSlot.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"slotCode":"B1-BF01","zone":"B1","vehicleType":"MOTORBIKE","monthlyFee":1200000}
                                """))
                .andExpect(status().isConflict());

        // Updating fee while keeping same vehicleType -> 200 OK
        mockMvc.perform(put("/api/parking/slots/" + occupiedSlot.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"slotCode":"B1-BF01","zone":"B1","vehicleType":"CAR","monthlyFee":1300000}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthlyFee").value(1300000));

        // Attempt by resident to change vehicleType while ACTIVE contract exists -> 409 Conflict
        mockMvc.perform(put("/api/resident/vehicles/" + vehicle.getId())
                        .header("Authorization", "Bearer " + residentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"licensePlate":"30A-88899","vehicleType":"MOTORBIKE","brandModel":"Wave","color":"Đỏ"}
                                """))
                .andExpect(status().isConflict());

        // Changing vehicleType on EMPTY slot -> 200 OK
        ParkingSlot emptySlot = parkingSlotRepository.save(ParkingSlot.builder()
                .slotCode("B1-BF02")
                .zone("B1")
                .vehicleType(VehicleType.MOTORBIKE)
                .status(ParkingSlotStatus.EMPTY)
                .monthlyFee(new BigDecimal("70000.00"))
                .isDeleted(false)
                .build());
        mockMvc.perform(put("/api/parking/slots/" + emptySlot.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"slotCode":"B1-BF02","zone":"B1","vehicleType":"CAR","monthlyFee":1200000}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.vehicleType").value("CAR"));
    }

    private User saveUser(String username, Role role, Household hh) {
        return userRepository.save(User.builder()
                .username(username)
                .passwordHash("$2a$10$dummyhashdummyhashdummyhashdummyhashdummyhashdummyhash")
                .fullName("Test " + username)
                .email(username + "@bluemoon.vn")
                .role(role)
                .household(hh)
                .isActive(true)
                .isDeleted(false)
                .emailVerified(true)
                .approvalStatus(ApprovalStatus.APPROVED)
                .build());
    }

    private Household saveHousehold(String aptCode) {
        Apartment apt = apartmentRepository.save(Apartment.builder()
                .apartmentCode(aptCode)
                .floor(10)
                .area(75.0)
                .status(ApartmentStatus.OCCUPIED)
                .isDeleted(false)
                .build());
        return householdRepository.save(Household.builder()
                .apartment(apt)
                .headName("Chủ hộ " + aptCode)
                .headCccd("001200" + String.format("%06d", Math.abs(aptCode.hashCode()) % 1000000))
                .phone("0912345678")
                .moveInDate(LocalDate.now())
                .status(HouseholdStatus.ACTIVE)
                .isDeleted(false)
                .build());
    }

    private String tokenOf(User user) {
        return jwtTokenProvider.generateToken(
                user.getId(), user.getUsername(), user.getRole().name(), user.getFullName());
    }
}
