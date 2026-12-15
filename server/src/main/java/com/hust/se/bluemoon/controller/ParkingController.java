package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.*;
import com.hust.se.bluemoon.entity.ParkingContractStatus;
import com.hust.se.bluemoon.entity.ParkingSlotStatus;
import com.hust.se.bluemoon.entity.VehicleType;
import com.hust.se.bluemoon.service.ParkingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/parking")
@RequiredArgsConstructor
public class ParkingController {

    private final ParkingService parkingService;

    @GetMapping("/summary")
    public ResponseEntity<ParkingSummaryResponse> getSummary() {
        return ResponseEntity.ok(parkingService.getSummary());
    }

    @GetMapping("/vehicles")
    public ResponseEntity<List<VehicleResponse>> getVehicles(
            @RequestParam(required = false) Integer householdId,
            @RequestParam(required = false) VehicleType vehicleType,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(parkingService.searchVehicles(householdId, vehicleType, keyword));
    }

    @PostMapping("/vehicles")
    public ResponseEntity<VehicleResponse> createVehicle(@Valid @RequestBody AdminVehicleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(parkingService.createVehicle(request));
    }

    @DeleteMapping("/vehicles/{id}")
    public ResponseEntity<Map<String, String>> deleteVehicle(@PathVariable Integer id) {
        parkingService.softDeleteVehicle(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa phương tiện thành công"));
    }

    @GetMapping("/slots")
    public ResponseEntity<List<ParkingSlotResponse>> getSlots(
            @RequestParam(required = false) ParkingSlotStatus status,
            @RequestParam(required = false) VehicleType vehicleType,
            @RequestParam(required = false) String zone) {
        return ResponseEntity.ok(parkingService.searchSlots(status, vehicleType, zone));
    }

    @PostMapping("/slots")
    public ResponseEntity<ParkingSlotResponse> createSlot(@Valid @RequestBody ParkingSlotRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(parkingService.createSlot(request));
    }

    @PutMapping("/slots/{id}")
    public ResponseEntity<ParkingSlotResponse> updateSlot(
            @PathVariable Integer id,
            @Valid @RequestBody ParkingSlotRequest request) {
        return ResponseEntity.ok(parkingService.updateSlot(id, request));
    }

    @DeleteMapping("/slots/{id}")
    public ResponseEntity<Map<String, String>> deleteSlot(@PathVariable Integer id) {
        parkingService.softDeleteSlot(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa lốt đỗ xe thành công"));
    }

    @GetMapping("/contracts")
    public ResponseEntity<List<ParkingContractResponse>> getContracts(
            @RequestParam(required = false) ParkingContractStatus status,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(parkingService.searchContracts(status, keyword));
    }

    @PostMapping("/contracts")
    public ResponseEntity<ParkingContractResponse> createContract(@Valid @RequestBody ParkingContractRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(parkingService.createContract(request));
    }

    @PutMapping("/contracts/{id}/terminate")
    public ResponseEntity<ParkingContractResponse> terminateContract(@PathVariable Integer id) {
        return ResponseEntity.ok(parkingService.terminateContract(id));
    }
}