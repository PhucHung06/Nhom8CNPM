package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.*;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.HouseholdRepository;
import com.hust.se.bluemoon.repository.ParkingContractRepository;
import com.hust.se.bluemoon.repository.ParkingSlotRepository;
import com.hust.se.bluemoon.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ParkingService {

    private final VehicleRepository vehicleRepository;
    private final ParkingSlotRepository parkingSlotRepository;
    private final ParkingContractRepository parkingContractRepository;
    private final HouseholdRepository householdRepository;

    @Transactional(readOnly = true)
    public List<VehicleResponse> searchVehicles(Integer householdId, VehicleType vehicleType, String keyword) {
        return vehicleRepository.searchVehicles(householdId, vehicleType, keyword)
                .stream()
                .map(this::toVehicleResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "ADMIN_CREATE_VEHICLE", targetTable = "vehicles")
    public VehicleResponse createVehicle(AdminVehicleRequest request) {
        Household household = householdRepository.findByIdAndIsDeletedFalse(request.getHouseholdId())
                .orElseThrow(() -> BusinessException
                        .notFound("Không tìm thấy hộ gia đình có ID: " + request.getHouseholdId()));
        if (household.getStatus() != HouseholdStatus.ACTIVE) {
            throw BusinessException.badRequest("Chỉ được đăng ký phương tiện cho hộ gia đình đang cư trú (ACTIVE)");
        }

        String normalizedPlate = normalizePlate(request.getLicensePlate());
        Optional<Vehicle> existingOpt = vehicleRepository.findByLicensePlateIgnoreCase(normalizedPlate);
        if (existingOpt.isPresent()) {
            Vehicle existing = existingOpt.get();
            if (!Boolean.TRUE.equals(existing.getIsDeleted())) {
                throw BusinessException.conflict("Biển số xe '" + normalizedPlate + "' đã tồn tại");
            }
            existing.setHousehold(household);
            existing.setLicensePlate(normalizedPlate);
            existing.setVehicleType(request.getVehicleType());
            existing.setBrandModel(trimNullable(request.getBrandModel()));
            existing.setColor(trimNullable(request.getColor()));
            existing.setStatus(VehicleStatus.ACTIVE);
            existing.setIsDeleted(false);
            return toVehicleResponse(vehicleRepository.save(existing));
        }

        Vehicle vehicle = Vehicle.builder()
                .household(household)
                .licensePlate(normalizedPlate)
                .vehicleType(request.getVehicleType())
                .brandModel(trimNullable(request.getBrandModel()))
                .color(trimNullable(request.getColor()))
                .status(VehicleStatus.ACTIVE)
                .isDeleted(false)
                .build();
        return toVehicleResponse(vehicleRepository.save(vehicle));
    }

    @Transactional
    @LogAudit(action = "ADMIN_DELETE_VEHICLE", targetTable = "vehicles")
    public void softDeleteVehicle(Integer id) {
        Vehicle vehicle = vehicleRepository.findDetailById(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy phương tiện có ID: " + id));
        if (parkingContractRepository.existsByVehicleIdAndStatusAndIsDeletedFalse(id, ParkingContractStatus.ACTIVE)) {
            throw BusinessException
                    .conflict("Phương tiện đang có hợp đồng thuê lốt đỗ hiệu lực, vui lòng thanh lý hợp đồng trước");
        }
        vehicle.setStatus(VehicleStatus.CANCELLED);
        vehicle.setIsDeleted(true);
        vehicleRepository.save(vehicle);
    }

    @Transactional(readOnly = true)
    public List<ParkingSlotResponse> searchSlots(ParkingSlotStatus status, VehicleType vehicleType, String zone) {
        return parkingSlotRepository.searchSlots(status, vehicleType, zone)
                .stream()
                .map(this::toSlotResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "CREATE_PARKING_SLOT", targetTable = "parking_slots")
    public ParkingSlotResponse createSlot(ParkingSlotRequest request) {
        String code = request.getSlotCode().trim().toUpperCase();
        Optional<ParkingSlot> existingOpt = parkingSlotRepository.findBySlotCodeIgnoreCase(code);
        if (existingOpt.isPresent()) {
            ParkingSlot existing = existingOpt.get();
            if (!Boolean.TRUE.equals(existing.getIsDeleted())) {
                throw BusinessException.conflict("Mã lốt đỗ '" + code + "' đã tồn tại");
            }
            existing.setSlotCode(code);
            existing.setZone(request.getZone().trim().toUpperCase());
            existing.setVehicleType(request.getVehicleType());
            existing.setMonthlyFee(request.getMonthlyFee());
            existing.setStatus(ParkingSlotStatus.EMPTY);
            existing.setIsDeleted(false);
            return toSlotResponse(parkingSlotRepository.save(existing));
        }

        ParkingSlot slot = ParkingSlot.builder()
                .slotCode(code)
                .zone(request.getZone().trim().toUpperCase())
                .vehicleType(request.getVehicleType())
                .monthlyFee(request.getMonthlyFee())
                .status(ParkingSlotStatus.EMPTY)
                .isDeleted(false)
                .build();
        return toSlotResponse(parkingSlotRepository.save(slot));
    }

    @Transactional
    @LogAudit(action = "UPDATE_PARKING_SLOT", targetTable = "parking_slots")
    public ParkingSlotResponse updateSlot(Integer id, ParkingSlotRequest request) {
        ParkingSlot slot = parkingSlotRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy lốt đỗ có ID: " + id));
        String code = request.getSlotCode().trim().toUpperCase();
        if (parkingSlotRepository.existsBySlotCodeIgnoreCaseAndIdNotAndIsDeletedFalse(code, id)) {
            throw BusinessException.conflict("Mã lốt đỗ '" + code + "' đã được sử dụng");
        }
        boolean isOccupied = slot.getStatus() == ParkingSlotStatus.OCCUPIED
                || parkingContractRepository.existsByParkingSlotIdAndStatusAndIsDeletedFalse(
                        id, ParkingContractStatus.ACTIVE);
        if (isOccupied && request.getVehicleType() != slot.getVehicleType()) {
            throw BusinessException.conflict("Không thể đổi loại phương tiện của lốt đỗ đang có xe thuê");
        }
        slot.setSlotCode(code);
        slot.setZone(request.getZone().trim().toUpperCase());
        slot.setVehicleType(request.getVehicleType());
        slot.setMonthlyFee(request.getMonthlyFee());
        return toSlotResponse(parkingSlotRepository.save(slot));
    }

    @Transactional
    @LogAudit(action = "DELETE_PARKING_SLOT", targetTable = "parking_slots")
    public void softDeleteSlot(Integer id) {
        ParkingSlot slot = parkingSlotRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy lốt đỗ có ID: " + id));
        if (slot.getStatus() == ParkingSlotStatus.OCCUPIED
                || parkingContractRepository.existsByParkingSlotIdAndStatusAndIsDeletedFalse(id,
                        ParkingContractStatus.ACTIVE)) {
            throw BusinessException.conflict("Không thể xóa lốt đỗ đang có xe thuê");
        }
        slot.setIsDeleted(true);
        parkingSlotRepository.save(slot);
    }

    @Transactional(readOnly = true)
    public List<ParkingContractResponse> searchContracts(ParkingContractStatus status, String keyword) {
        return parkingContractRepository.searchContracts(status, keyword)
                .stream()
                .map(this::toContractResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "CREATE_PARKING_CONTRACT", targetTable = "parking_contracts")
    public ParkingContractResponse createContract(ParkingContractRequest request) {
        Vehicle vehicle = vehicleRepository.findDetailById(request.getVehicleId())
                .orElseThrow(() -> BusinessException
                        .notFound("Không tìm thấy phương tiện có ID: " + request.getVehicleId()));
        if (vehicle.getStatus() != VehicleStatus.ACTIVE) {
            throw BusinessException.badRequest("Phương tiện không ở trạng thái hoạt động");
        }
        if (parkingContractRepository.existsByVehicleIdAndStatusAndIsDeletedFalse(vehicle.getId(),
                ParkingContractStatus.ACTIVE)) {
            throw BusinessException.conflict(
                    "Phương tiện '" + vehicle.getLicensePlate() + "' đã có hợp đồng thuê lốt đỗ đang hiệu lực");
        }

        ParkingSlot slot = parkingSlotRepository.findByIdForUpdate(request.getParkingSlotId())
                .orElseThrow(
                        () -> BusinessException.notFound("Không tìm thấy lốt đỗ có ID: " + request.getParkingSlotId()));
        if (slot.getStatus() != ParkingSlotStatus.EMPTY) {
            throw BusinessException.conflict("Lốt đỗ '" + slot.getSlotCode() + "' hiện không còn trống");
        }
        if (slot.getVehicleType() != vehicle.getVehicleType()) {
            throw BusinessException.badRequest("Loại lốt đỗ (" + slot.getVehicleType()
                    + ") không khớp với loại phương tiện (" + vehicle.getVehicleType() + ")");
        }

        slot.setStatus(ParkingSlotStatus.OCCUPIED);
        parkingSlotRepository.save(slot);

        BigDecimal fee = request.getMonthlyFee() != null ? request.getMonthlyFee() : slot.getMonthlyFee();
        ParkingContract contract = ParkingContract.builder()
                .vehicle(vehicle)
                .parkingSlot(slot)
                .household(vehicle.getHousehold())
                .startDate(request.getStartDate() != null ? request.getStartDate() : LocalDate.now())
                .monthlyFee(fee)
                .status(ParkingContractStatus.ACTIVE)
                .isDeleted(false)
                .build();

        return toContractResponse(parkingContractRepository.save(contract));
    }

    @Transactional
    @LogAudit(action = "TERMINATE_PARKING_CONTRACT", targetTable = "parking_contracts")
    public ParkingContractResponse terminateContract(Integer id) {
        ParkingContract contract = parkingContractRepository.findDetailById(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hợp đồng bãi đỗ có ID: " + id));
        if (contract.getStatus() != ParkingContractStatus.ACTIVE) {
            throw BusinessException.badRequest("Hợp đồng này đã được thanh lý trước đó");
        }

        ParkingSlot slot = parkingSlotRepository.findByIdForUpdate(contract.getParkingSlot().getId())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy lốt đỗ liên kết"));
        slot.setStatus(ParkingSlotStatus.EMPTY);
        parkingSlotRepository.save(slot);

        contract.setStatus(ParkingContractStatus.TERMINATED);
        contract.setEndDate(LocalDate.now());
        return toContractResponse(parkingContractRepository.save(contract));
    }

    @Transactional(readOnly = true)
    public ParkingSummaryResponse getSummary() {
        long totalSlots = parkingSlotRepository.countByIsDeletedFalse();
        long occupiedSlots = parkingSlotRepository.countByStatusAndIsDeletedFalse(ParkingSlotStatus.OCCUPIED);
        long emptySlots = parkingSlotRepository.countByStatusAndIsDeletedFalse(ParkingSlotStatus.EMPTY);
        long activeVehicles = vehicleRepository.countByIsDeletedFalse();
        long activeContracts = parkingContractRepository.countByStatusAndIsDeletedFalse(ParkingContractStatus.ACTIVE);
        return ParkingSummaryResponse.builder()
                .totalSlots(totalSlots)
                .occupiedSlots(occupiedSlots)
                .emptySlots(emptySlots)
                .activeVehicles(activeVehicles)
                .activeContracts(activeContracts)
                .build();
    }

    private String normalizePlate(String plate) {
        return plate.trim().toUpperCase().replaceAll("\\s+", "");
    }

    private String trimNullable(String value) {
        if (value == null)
            return null;
        String t = value.trim();
        return t.isEmpty() ? null : t;
    }

    private VehicleResponse toVehicleResponse(Vehicle v) {
        return VehicleResponse.builder()
                .id(v.getId())
                .householdId(v.getHousehold().getId())
                .apartmentCode(v.getHousehold().getApartment().getApartmentCode())
                .licensePlate(v.getLicensePlate())
                .vehicleType(v.getVehicleType().name())
                .brandModel(v.getBrandModel())
                .color(v.getColor())
                .status(v.getStatus().name())
                .createdAt(v.getCreatedAt())
                .build();
    }

    private ParkingSlotResponse toSlotResponse(ParkingSlot ps) {
        return ParkingSlotResponse.builder()
                .id(ps.getId())
                .slotCode(ps.getSlotCode())
                .zone(ps.getZone())
                .vehicleType(ps.getVehicleType().name())
                .status(ps.getStatus().name())
                .monthlyFee(ps.getMonthlyFee())
                .createdAt(ps.getCreatedAt())
                .build();
    }

    private ParkingContractResponse toContractResponse(ParkingContract pc) {
        return ParkingContractResponse.builder()
                .id(pc.getId())
                .vehicleId(pc.getVehicle().getId())
                .licensePlate(pc.getVehicle().getLicensePlate())
                .vehicleType(pc.getVehicle().getVehicleType().name())
                .parkingSlotId(pc.getParkingSlot().getId())
                .slotCode(pc.getParkingSlot().getSlotCode())
                .zone(pc.getParkingSlot().getZone())
                .householdId(pc.getHousehold().getId())
                .apartmentCode(pc.getHousehold().getApartment().getApartmentCode())
                .startDate(pc.getStartDate())
                .endDate(pc.getEndDate())
                .monthlyFee(pc.getMonthlyFee())
                .status(pc.getStatus().name())
                .createdAt(pc.getCreatedAt())
                .build();
    }
}