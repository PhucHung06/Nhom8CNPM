package com.hust.se.bluemoon;

import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.repository.*;
import com.hust.se.bluemoon.util.JwtTokenProvider;
import com.hust.se.bluemoon.util.VnPayUtil;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class Sprint3FullIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private JwtTokenProvider jwtTokenProvider;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ApartmentRepository apartmentRepository;
    @Autowired
    private HouseholdRepository householdRepository;
    @Autowired
    private BillingCycleRepository billingCycleRepository;
    @Autowired
    private InvoiceRepository invoiceRepository;
    @Autowired
    private PaymentTransactionRepository paymentTransactionRepository;

    @Value("${vnpay.hash-secret:BLUEMOONDEMOHASHSECRET2026HMACSHA512KEY}")
    private String vnpaySecret;

    @Test
    void vnpayIpnShouldBeIdempotentAndRejectInvalidChecksum() throws Exception {
        User admin = userRepository.save(User.builder()
                .username("s3_test_admin")
                .passwordHash("unused-test-hash")
                .fullName("Sprint 3 Test Admin")
                .role(Role.ADMIN)
                .isActive(true)
                .isDeleted(false)
                .approvalStatus(ApprovalStatus.APPROVED)
                .emailVerified(true)
                .build());
        Apartment apt = apartmentRepository.save(Apartment.builder()
                .apartmentCode("S3-101")
                .floor(1)
                .area(70.0)
                .status(ApartmentStatus.OCCUPIED)
                .isDeleted(false)
                .build());
        Household hh = householdRepository.save(Household.builder()
                .apartment(apt)
                .headName("Nguyen Van Test")
                .headCccd("001200001122")
                .phone("0912345678")
                .moveInDate(LocalDate.now())
                .status(HouseholdStatus.ACTIVE)
                .isDeleted(false)
                .build());
        BillingCycle cycle = billingCycleRepository.save(BillingCycle.builder()
                .cycleName("Test billing cycle")
                .billingPeriod("2026-12")
                .dueDate(LocalDate.of(2026, 12, 25))
                .status(BillingCycleStatus.OPEN)
                .createdBy(admin)
                .isDeleted(false)
                .build());
        Invoice invoice = invoiceRepository.save(Invoice.builder()
                .invoiceCode("INV-S3-001")
                .billingCycle(cycle)
                .household(hh)
                .billingPeriod("2026-12")
                .totalAmount(new BigDecimal("500000.00"))
                .status(InvoiceStatus.UNPAID)
                .isDeleted(false)
                .build());

        PaymentTransaction txn = paymentTransactionRepository.save(PaymentTransaction.builder()
                .invoice(invoice)
                .txnRef("TXNS3001")
                .amount(new BigDecimal("500000.00"))
                .status(PaymentTransactionStatus.PENDING)
                .build());

        // Sai chữ ký -> RspCode = 97
        mockMvc.perform(get("/api/payments/vnpay/ipn")
                .param("vnp_TxnRef", txn.getTxnRef())
                .param("vnp_Amount", "50000000")
                .param("vnp_ResponseCode", "00")
                .param("vnp_SecureHash", "INVALID_HASH"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.RspCode").value("97"));

        Map<String, String> ipnParams = new HashMap<>();
        ipnParams.put("vnp_TxnRef", txn.getTxnRef());
        ipnParams.put("vnp_Amount", "50000000");
        ipnParams.put("vnp_ResponseCode", "00");
        ipnParams.put("vnp_TransactionStatus", "00");
        ipnParams.put("vnp_TransactionNo", "14555666");
        ipnParams.put("vnp_BankCode", "NCB");
        String validHash = VnPayUtil.hmacSHA512(vnpaySecret, VnPayUtil.buildHashData(ipnParams));

        // Lần 1 -> RspCode = 00
        mockMvc.perform(get("/api/payments/vnpay/ipn")
                .param("vnp_TxnRef", txn.getTxnRef())
                .param("vnp_Amount", "50000000")
                .param("vnp_ResponseCode", "00")
                .param("vnp_TransactionStatus", "00")
                .param("vnp_TransactionNo", "14555666")
                .param("vnp_BankCode", "NCB")
                .param("vnp_SecureHash", validHash))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.RspCode").value("00"));

        // Lần 2 (Idempotent) -> RspCode = 02
        mockMvc.perform(get("/api/payments/vnpay/ipn")
                .param("vnp_TxnRef", txn.getTxnRef())
                .param("vnp_Amount", "50000000")
                .param("vnp_ResponseCode", "00")
                .param("vnp_TransactionStatus", "00")
                .param("vnp_TransactionNo", "14555666")
                .param("vnp_BankCode", "NCB")
                .param("vnp_SecureHash", validHash))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.RspCode").value("02"));
    }

    @Test
    void residentCannotAccessAdminParkingAndComplaintsEndpoints() throws Exception {
        User resident = userRepository.save(User.builder()
                .username("res_s3_rbac")
                .passwordHash("$2a$10$dummyhashdummyhashdummyhashdummyhashdummyhashdummyhash")
                .fullName("Resident S3")
                .email("res_s3_rbac@bluemoon.vn")
                .role(Role.RESIDENT)
                .isActive(true)
                .isDeleted(false)
                .emailVerified(true)
                .approvalStatus(ApprovalStatus.APPROVED)
                .build());
        String token = jwtTokenProvider.generateToken(
                resident.getId(), resident.getUsername(), resident.getRole().name(), resident.getFullName());

        mockMvc.perform(get("/api/parking/summary")
                .header("Authorization", "Bearer " + token)
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/complaints")
                .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }
}