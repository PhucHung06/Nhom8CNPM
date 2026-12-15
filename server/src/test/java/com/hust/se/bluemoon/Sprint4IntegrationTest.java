package com.hust.se.bluemoon;

import com.hust.se.bluemoon.entity.ApprovalStatus;
import com.hust.se.bluemoon.entity.Role;
import com.hust.se.bluemoon.entity.SystemConfig;
import com.hust.se.bluemoon.entity.User;
import com.hust.se.bluemoon.repository.SystemConfigRepository;
import com.hust.se.bluemoon.repository.UserRepository;
import com.hust.se.bluemoon.util.JwtTokenProvider;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class Sprint4IntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private SystemConfigRepository systemConfigRepository;

    @Test
    void adminCanAccessDashboardReportsAuditLogsAndSettingsWhileResidentGets403() throws Exception {
        User admin = userRepository.save(User.builder()
                .username("admin_s4_test")
                .passwordHash("$2a$10$dummyhashdummyhashdummyhashdummyhashdummyhashdummyhash")
                .fullName("Admin S4")
                .email("admin_s4_test@bluemoon.vn")
                .role(Role.ADMIN)
                .isActive(true)
                .isDeleted(false)
                .emailVerified(true)
                .approvalStatus(ApprovalStatus.APPROVED)
                .build());
        User resident = userRepository.save(User.builder()
                .username("res_s4_test")
                .passwordHash("$2a$10$dummyhashdummyhashdummyhashdummyhashdummyhashdummyhash")
                .fullName("Resident S4")
                .email("res_s4_test@bluemoon.vn")
                .role(Role.RESIDENT)
                .isActive(true)
                .isDeleted(false)
                .emailVerified(true)
                .approvalStatus(ApprovalStatus.APPROVED)
                .build());

        systemConfigRepository.save(SystemConfig.builder()
                .configKey("DEFAULT_ELECTRICITY_PRICE")
                .configValue("3500")
                .description("Đơn giá điện")
                .build());

        String adminToken = jwtTokenProvider.generateToken(
                admin.getId(), admin.getUsername(), admin.getRole().name(), admin.getFullName());
        String residentToken = jwtTokenProvider.generateToken(
                resident.getId(), resident.getUsername(), resident.getRole().name(), resident.getFullName());

        mockMvc.perform(get("/api/dashboard/summary")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalApartments").exists());

        mockMvc.perform(get("/api/reports/invoices/excel")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/reports/invoices/pdf")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PDF));

        mockMvc.perform(put("/api/admin/settings/DEFAULT_ELECTRICITY_PRICE")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"configValue\":\"3800\",\"description\":\"Đơn giá điện mới\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.configValue").value("3800"));

        mockMvc.perform(get("/api/admin/audit-logs")
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").isArray());

        // RBAC 403 đối với RESIDENT
        mockMvc.perform(get("/api/dashboard/summary")
                .header("Authorization", "Bearer " + residentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/audit-logs")
                .header("Authorization", "Bearer " + residentToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/settings")
                .header("Authorization", "Bearer " + residentToken))
                .andExpect(status().isForbidden());
    }
}