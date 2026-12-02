package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.HouseholdResponse;
import com.hust.se.bluemoon.dto.InvoiceResponse;
import com.hust.se.bluemoon.dto.NotificationReadStatusRequest;
import com.hust.se.bluemoon.dto.ParkingContractResponse;
import com.hust.se.bluemoon.dto.ResidentNotificationResponse;
import com.hust.se.bluemoon.dto.ResidentResponse;
import com.hust.se.bluemoon.dto.UtilityReadingResponse;
import com.hust.se.bluemoon.dto.VehicleRequest;
import com.hust.se.bluemoon.dto.VehicleResponse;
import com.hust.se.bluemoon.entity.InvoiceStatus;
import com.hust.se.bluemoon.entity.User;
import com.hust.se.bluemoon.entity.UtilityServiceType;
import com.hust.se.bluemoon.repository.UserRepository;
import com.hust.se.bluemoon.service.AuthService;
import com.hust.se.bluemoon.service.HouseholdService;
import com.hust.se.bluemoon.service.InvoiceService;
import com.hust.se.bluemoon.service.NotificationService;
import com.hust.se.bluemoon.service.ResidentParkingService;
import com.hust.se.bluemoon.service.ResidentService;
import com.hust.se.bluemoon.service.UtilityService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resident")
@RequiredArgsConstructor
public class ResidentPortalController {

    private final AuthService authService;
    private final UserRepository userRepository;
    private final HouseholdService householdService;
    private final ResidentService residentService;
    private final UtilityService utilityService;
    private final InvoiceService invoiceService;
    private final ResidentParkingService residentParkingService;
    private final NotificationService notificationService;

    @GetMapping("/my-household")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getMyHousehold() {
        User current = authService.getCurrentAuthenticatedUser();
        User user = userRepository.findByIdAndIsDeletedFalse(current.getId()).orElseThrow();

        Map<String, Object> result = new LinkedHashMap<>();
        if (user.getHousehold() == null) {
            result.put("assigned", false);
            result.put("household", null);
            result.put("residents", List.of());
            return ResponseEntity.ok(result);
        }

        Integer householdId = user.getHousehold().getId();
        HouseholdResponse household = householdService.getHouseholdById(householdId);
        List<ResidentResponse> residents = residentService.getResidentsByHousehold(householdId);

        result.put("assigned", true);
        result.put("household", household);
        result.put("residents", residents);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/utilities")
    @Transactional(readOnly = true)
    public ResponseEntity<List<UtilityReadingResponse>> getMyUtilities(
            @RequestParam(required = false) String billingPeriod,
            @RequestParam(required = false) UtilityServiceType serviceType) {
        Integer householdId = resolveCurrentHouseholdId();
        return ResponseEntity.ok(utilityService.getResidentUtilities(householdId, billingPeriod, serviceType));
    }

    @GetMapping("/invoices")
    @Transactional(readOnly = true)
    public ResponseEntity<List<InvoiceResponse>> getMyInvoices(
            @RequestParam(required = false) String billingPeriod,
            @RequestParam(required = false) InvoiceStatus status) {
        Integer householdId = resolveCurrentHouseholdId();
        return ResponseEntity.ok(invoiceService.getResidentInvoices(householdId, billingPeriod, status));
    }

    @GetMapping("/invoices/{id}")
    @Transactional(readOnly = true)
    public ResponseEntity<InvoiceResponse> getMyInvoiceDetail(@PathVariable Integer id) {
        Integer householdId = resolveCurrentHouseholdId();
        return ResponseEntity.ok(invoiceService.getResidentInvoiceDetail(householdId, id));
    }

    @GetMapping("/vehicles")
    @Transactional(readOnly = true)
    public ResponseEntity<List<VehicleResponse>> getMyVehicles() {
        Integer householdId = resolveCurrentHouseholdId();
        return ResponseEntity.ok(residentParkingService.getResidentVehicles(householdId));
    }

    @PostMapping("/vehicles")
    public ResponseEntity<VehicleResponse> createMyVehicle(@Valid @RequestBody VehicleRequest request) {
        Integer householdId = resolveCurrentHouseholdId();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(residentParkingService.createResidentVehicle(householdId, request));
    }

    @PutMapping("/vehicles/{id}")
    public ResponseEntity<VehicleResponse> updateMyVehicle(
            @PathVariable Integer id,
            @Valid @RequestBody VehicleRequest request) {
        Integer householdId = resolveCurrentHouseholdId();
        return ResponseEntity.ok(residentParkingService.updateResidentVehicle(householdId, id, request));
    }

    @DeleteMapping("/vehicles/{id}")
    public ResponseEntity<Map<String, String>> deleteMyVehicle(@PathVariable Integer id) {
        Integer householdId = resolveCurrentHouseholdId();
        residentParkingService.softDeleteResidentVehicle(householdId, id);
        return ResponseEntity.ok(Map.of("message", "Đã hủy phương tiện thành công"));
    }

    @GetMapping("/parking-contracts")
    @Transactional(readOnly = true)
    public ResponseEntity<List<ParkingContractResponse>> getMyParkingContracts() {
        Integer householdId = resolveCurrentHouseholdId();
        return ResponseEntity.ok(residentParkingService.getResidentParkingContracts(householdId));
    }

    @GetMapping("/notifications")
    @Transactional(readOnly = true)
    public ResponseEntity<List<ResidentNotificationResponse>> getMyNotifications() {
        User current = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(notificationService.getResidentNotifications(current.getId()));
    }

    @PutMapping("/notifications/{id}/read-status")
    public ResponseEntity<ResidentNotificationResponse> updateMyNotificationReadStatus(
            @PathVariable Integer id,
            @Valid @RequestBody NotificationReadStatusRequest request) {
        User current = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(notificationService.updateReadStatus(
                current.getId(), id, Boolean.TRUE.equals(request.getIsRead())));
    }

    private Integer resolveCurrentHouseholdId() {
        User current = authService.getCurrentAuthenticatedUser();
        User user = userRepository.findByIdAndIsDeletedFalse(current.getId()).orElseThrow();
        return user.getHousehold() != null ? user.getHousehold().getId() : null;
    }
}
