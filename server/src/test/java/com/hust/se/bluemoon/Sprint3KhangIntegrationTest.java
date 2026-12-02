package com.hust.se.bluemoon;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.repository.*;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class Sprint3KhangIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private PasswordEncoder passwordEncoder;

    @Autowired private NotificationRecipientRepository notificationRecipientRepository;
    @Autowired private NotificationRepository notificationRepository;
    @Autowired private ParkingContractRepository parkingContractRepository;
    @Autowired private ParkingSlotRepository parkingSlotRepository;
    @Autowired private VehicleRepository vehicleRepository;
    @Autowired private AuditLogRepository auditLogRepository;
    @Autowired private PasswordHistoryRepository passwordHistoryRepository;
    @Autowired private EmailOtpRepository emailOtpRepository;
    @Autowired private ResidentRepository residentRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private HouseholdRepository householdRepository;
    @Autowired private ApartmentRepository apartmentRepository;

    @MockBean
    private JavaMailSender javaMailSender;

    private String adminToken;
    private String resident1Token;
    private String resident2Token;
    private Household household1;
    private Household household2;

    @BeforeEach
    void setUp() throws Exception {
        cleanAllTables();

        userRepository.save(User.builder()
                .username("admin_s3")
                .passwordHash(passwordEncoder.encode("Admin@2026"))
                .fullName("Quản Trị Viên S3")
                .email("admin_s3@bluemoon.vn")
                .role(Role.ADMIN)
                .isActive(true)
                .isDeleted(false)
                .approvalStatus(ApprovalStatus.APPROVED)
                .emailVerified(true)
                .passwordChangedAt(LocalDateTime.now())
                .build());

        Apartment apt1 = apartmentRepository.save(Apartment.builder()
                .apartmentCode("A1-101").floor(1).area(75.0).status(ApartmentStatus.OCCUPIED).build());
        Apartment apt2 = apartmentRepository.save(Apartment.builder()
                .apartmentCode("A1-201").floor(2).area(85.0).status(ApartmentStatus.OCCUPIED).build());

        household1 = householdRepository.save(Household.builder()
                .apartment(apt1).headName("Nguyễn Văn A").headCccd("001090000101")
                .phone("0901000101").moveInDate(LocalDate.of(2026, 1, 1))
                .status(HouseholdStatus.ACTIVE).build());
        household2 = householdRepository.save(Household.builder()
                .apartment(apt2).headName("Trần Thị B").headCccd("001090000201")
                .phone("0901000201").moveInDate(LocalDate.of(2026, 2, 1))
                .status(HouseholdStatus.ACTIVE).build());

        userRepository.save(User.builder()
                .username("res_floor1")
                .passwordHash(passwordEncoder.encode("User@2026"))
                .fullName("Nguyễn Văn A")
                .email("res_f1@bluemoon.vn")
                .role(Role.RESIDENT)
                .household(household1)
                .isActive(true)
                .isDeleted(false)
                .approvalStatus(ApprovalStatus.APPROVED)
                .emailVerified(true)
                .passwordChangedAt(LocalDateTime.now())
                .build());

        userRepository.save(User.builder()
                .username("res_floor2")
                .passwordHash(passwordEncoder.encode("User@2026"))
                .fullName("Trần Thị B")
                .email("res_f2@bluemoon.vn")
                .role(Role.RESIDENT)
                .household(household2)
                .isActive(true)
                .isDeleted(false)
                .approvalStatus(ApprovalStatus.APPROVED)
                .emailVerified(true)
                .passwordChangedAt(LocalDateTime.now())
                .build());

        adminToken = login("admin_s3", "Admin@2026");
        resident1Token = login("res_floor1", "User@2026");
        resident2Token = login("res_floor2", "User@2026");
    }

    @AfterEach
    void tearDown() {
        cleanAllTables();
    }

    private void cleanAllTables() {
        notificationRecipientRepository.deleteAll();
        notificationRepository.deleteAll();
        parkingContractRepository.deleteAll();
        parkingSlotRepository.deleteAll();
        vehicleRepository.deleteAll();
        auditLogRepository.deleteAll();
        passwordHistoryRepository.deleteAll();
        emailOtpRepository.deleteAll();
        residentRepository.deleteAll();
        userRepository.deleteAll();
        householdRepository.deleteAll();
        apartmentRepository.deleteAll();
    }

    private String login(String username, String password) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of("username", username, "password", password));
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(res.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void pb012NotificationsByScopeReadRateRbacAndSoftDelete() throws Exception {
        // RBAC: RESIDENT bị chặn HTTP 403 trên /api/notifications
        mockMvc.perform(get("/api/notifications").header("Authorization", "Bearer " + resident1Token))
                .andExpect(status().isForbidden());

        // 1. Gửi thông báo toàn tòa nhà (ALL) -> 2 người nhận
        MvcResult allRes = mockMvc.perform(post("/api/notifications")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Thông báo bảo trì thang máy","content":"Bảo trì từ 9h đến 11h ngày mai","scope":"ALL"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalRecipients").value(2))
                .andExpect(jsonPath("$.readCount").value(0))
                .andExpect(jsonPath("$.readRate").value(0.0))
                .andReturn();
        int notifAllId = objectMapper.readTree(allRes.getResponse().getContentAsString()).get("id").asInt();

        // 2. Cư dân tầng 1 đánh dấu đã đọc -> readCount = 1, readRate = 50.0%
        mockMvc.perform(put("/api/resident/notifications/" + notifAllId + "/read-status")
                        .header("Authorization", "Bearer " + resident1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"isRead\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.isRead").value(true));

        mockMvc.perform(get("/api/notifications/" + notifAllId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.readCount").value(1))
                .andExpect(jsonPath("$.readRate").value(50.0));

        // 3. Gửi thông báo theo tầng (FLOOR = 2) -> chỉ 1 người nhận (res_floor2)
        mockMvc.perform(post("/api/notifications")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"title":"Vệ sinh hành lang tầng 2","content":"Đề nghị giữ gọn hành lang tầng 2","scope":"FLOOR","targetValue":"2"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalRecipients").value(1));

        // 4. Gửi thông báo theo hộ cụ thể (HOUSEHOLD = household1) -> chỉ 1 người nhận (res_floor1)
        mockMvc.perform(post("/api/notifications")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(String.format(
                                "{\"title\":\"Nhắc lịch họp hộ A1-101\",\"content\":\"Mời chủ hộ họp ban quản trị\",\"scope\":\"HOUSEHOLD\",\"targetValue\":\"%d\"}",
                                household1.getId())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalRecipients").value(1));

        // 5. Xóa mềm thông báo & kiểm tra Audit Log
        mockMvc.perform(delete("/api/notifications/" + notifAllId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        assertThat(auditLogRepository.count()).isGreaterThan(0);
    }

    @Test
    void pb011ResidentVehiclesCrudDuplicatePlateAntiIdorAndParkingContracts() throws Exception {
        // 1. Cư dân hộ 1 đăng ký xe thành công
        MvcResult createRes = mockMvc.perform(post("/api/resident/vehicles")
                        .header("Authorization", "Bearer " + resident1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"licensePlate":"30A-12345","vehicleType":"CAR","brandModel":"Toyota Vios","color":"Trắng"}
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.licensePlate").value("30A-12345"))
                .andExpect(jsonPath("$.apartmentCode").value("A1-101"))
                .andReturn();
        int vehicleId = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("id").asInt();

        // 2. Hộ 2 đăng ký trùng biển số -> 409 Conflict
        mockMvc.perform(post("/api/resident/vehicles")
                        .header("Authorization", "Bearer " + resident2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"licensePlate":"30a-12345","vehicleType":"CAR","brandModel":"Honda City","color":"Đen"}
                                """))
                .andExpect(status().isConflict());

        // 3. Anti-IDOR: Hộ 2 cố sửa hoặc xóa xe hộ 1 -> 403 Forbidden
        mockMvc.perform(put("/api/resident/vehicles/" + vehicleId)
                        .header("Authorization", "Bearer " + resident2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"licensePlate":"30A-99999","vehicleType":"CAR","brandModel":"Hack","color":"Đỏ"}
                                """))
                .andExpect(status().isForbidden());

        mockMvc.perform(delete("/api/resident/vehicles/" + vehicleId)
                        .header("Authorization", "Bearer " + resident2Token))
                .andExpect(status().isForbidden());

        // 4. Hộ 1 cập nhật thông tin xe của chính mình -> 200 OK
        mockMvc.perform(put("/api/resident/vehicles/" + vehicleId)
                        .header("Authorization", "Bearer " + resident1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"licensePlate":"30A-12345","vehicleType":"CAR","brandModel":"Toyota Vios G","color":"Bạc"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.brandModel").value("Toyota Vios G"));

        // 5. Tạo hợp đồng thuê lốt đỗ cho xe hộ 1 -> Hộ 1 xem thấy, Hộ 2 không thấy (Anti-IDOR)
        Vehicle savedVehicle = vehicleRepository.findById(vehicleId).orElseThrow();
        ParkingSlot slot = parkingSlotRepository.save(ParkingSlot.builder()
                .slotCode("B1-C01").zone("Hầm B1").vehicleType(VehicleType.CAR)
                .status(ParkingSlotStatus.OCCUPIED).monthlyFee(new BigDecimal("1200000.00")).build());
        ParkingContract contract = parkingContractRepository.save(ParkingContract.builder()
                .vehicle(savedVehicle).parkingSlot(slot).household(household1)
                .startDate(LocalDate.of(2026, 11, 1))
                .monthlyFee(new BigDecimal("1200000.00"))
                .status(ParkingContractStatus.ACTIVE).isDeleted(false).build());

        mockMvc.perform(get("/api/resident/parking-contracts")
                        .header("Authorization", "Bearer " + resident1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].slotCode").value("B1-C01"));

        mockMvc.perform(get("/api/resident/parking-contracts")
                        .header("Authorization", "Bearer " + resident2Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // 6. Chặn xóa xe khi đang có hợp đồng thuê lốt ACTIVE -> 409 Conflict
        mockMvc.perform(delete("/api/resident/vehicles/" + vehicleId)
                        .header("Authorization", "Bearer " + resident1Token))
                .andExpect(status().isConflict());

        // 7. Sau khi thanh lý hợp đồng -> Hộ 1 xóa mềm xe thành công
        contract.setStatus(ParkingContractStatus.TERMINATED);
        parkingContractRepository.save(contract);

        mockMvc.perform(delete("/api/resident/vehicles/" + vehicleId)
                        .header("Authorization", "Bearer " + resident1Token))
                .andExpect(status().isOk());

        assertThat(auditLogRepository.count()).isGreaterThan(0);
    }
}
