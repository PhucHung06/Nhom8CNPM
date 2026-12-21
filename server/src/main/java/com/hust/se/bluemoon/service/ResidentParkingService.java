package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.ParkingContractResponse;
import com.hust.se.bluemoon.dto.VehicleRequest;
import com.hust.se.bluemoon.dto.VehicleResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.HouseholdRepository;
import com.hust.se.bluemoon.repository.ParkingContractRepository;
import com.hust.se.bluemoon.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ResidentParkingService {

    private final VehicleRepository vehicleRepository;
    private final ParkingContractRepository parkingContractRepository;
    private final HouseholdRepository householdRepository;

    @Transactional(readOnly = true)
    public List<VehicleResponse> getResidentVehicles(Integer householdId) {
        if (householdId == null) {
            return List.of();
        }
        return vehicleRepository.findByHouseholdIdWithDetails(householdId)
                .stream()
                .map(this::toVehicleResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "CREATE_RESIDENT_VEHICLE", targetTable = "vehicles")
    public VehicleResponse createResidentVehicle(Integer householdId, VehicleRequest request) {
        if (householdId == null) {
            throw BusinessException.forbidden("Tài khoản của bạn chưa được gắn với hộ gia đình nào");
        }
        Household household = householdRepository.findByIdAndIsDeletedFalse(householdId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy thông tin hộ gia đình"));
        if (household.getStatus() != HouseholdStatus.ACTIVE) {
            throw BusinessException.badRequest("Chỉ hộ gia đình đang cư trú (ACTIVE) mới được đăng ký phương tiện");
        }

        String normalizedPlate = normalizeLicensePlate(request.getLicensePlate());
        Optional<Vehicle> existingOpt = vehicleRepository.findByLicensePlateIgnoreCase(normalizedPlate);
        if (existingOpt.isPresent()) {
            Vehicle existing = existingOpt.get();
            if (!Boolean.TRUE.equals(existing.getIsDeleted())) {
                throw BusinessException.conflict("Biển số xe '" + normalizedPlate + "' đã tồn tại trong hệ thống");
            }
            // Khôi phục bản ghi đã xóa mềm để tránh vướng UNIQUE(license_plate)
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
    @LogAudit(action = "UPDATE_RESIDENT_VEHICLE", targetTable = "vehicles")
    public VehicleResponse updateResidentVehicle(Integer householdId, Integer vehicleId, VehicleRequest request) {
        if (householdId == null) {
            throw BusinessException.forbidden("Tài khoản của bạn chưa được gắn với hộ gia đình nào");
        }
        Vehicle vehicle = vehicleRepository.findDetailById(vehicleId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy phương tiện có ID: " + vehicleId));
        if (!vehicle.getHousehold().getId().equals(householdId)) {
            throw BusinessException.forbidden("Bạn không có quyền chỉnh sửa phương tiện của hộ gia đình khác");
        }

        String normalizedPlate = normalizeLicensePlate(request.getLicensePlate());
        if (vehicleRepository.existsByLicensePlateIgnoreCaseAndIdNotAndIsDeletedFalse(normalizedPlate, vehicleId)) {
            throw BusinessException.conflict("Biển số xe '" + normalizedPlate + "' đã được sử dụng");
        }
        Optional<Vehicle> softDeletedConflict = vehicleRepository.findByLicensePlateIgnoreCase(normalizedPlate);
        if (softDeletedConflict.isPresent() && !softDeletedConflict.get().getId().equals(vehicleId)) {
            throw BusinessException.conflict("Biển số xe '" + normalizedPlate + "' đã tồn tại trong lịch sử hệ thống");
        }
        if (request.getVehicleType() != vehicle.getVehicleType()
                && parkingContractRepository.existsByVehicleIdAndStatusAndIsDeletedFalse(
                        vehicleId, ParkingContractStatus.ACTIVE)) {
            throw BusinessException.conflict(
                    "Không thể đổi loại phương tiện khi xe đang có hợp đồng thuê lốt đỗ hiệu lực");
        }

        vehicle.setLicensePlate(normalizedPlate);
        vehicle.setVehicleType(request.getVehicleType());
        vehicle.setBrandModel(trimNullable(request.getBrandModel()));
        vehicle.setColor(trimNullable(request.getColor()));

        return toVehicleResponse(vehicleRepository.save(vehicle));
    }

    @Transactional
    @LogAudit(action = "DELETE_RESIDENT_VEHICLE", targetTable = "vehicles")
    public void softDeleteResidentVehicle(Integer householdId, Integer vehicleId) {
        if (householdId == null) {
            throw BusinessException.forbidden("Tài khoản của bạn chưa được gắn với hộ gia đình nào");
        }
        Vehicle vehicle = vehicleRepository.findDetailById(vehicleId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy phương tiện có ID: " + vehicleId));
        if (!vehicle.getHousehold().getId().equals(householdId)) {
            throw BusinessException.forbidden("Bạn không có quyền hủy phương tiện của hộ gia đình khác");
        }
        if (parkingContractRepository.existsByVehicleIdAndStatusAndIsDeletedFalse(vehicleId, ParkingContractStatus.ACTIVE)) {
            throw BusinessException.conflict(
                    "Phương tiện '" + vehicle.getLicensePlate() + "' đang có hợp đồng thuê lốt đỗ xe hiệu lực, vui lòng thanh lý hợp đồng trước");
        }

        vehicle.setStatus(VehicleStatus.CANCELLED);
        vehicle.setIsDeleted(true);
        vehicleRepository.save(vehicle);
    }

    @Transactional(readOnly = true)
    public List<ParkingContractResponse> getResidentParkingContracts(Integer householdId) {
        if (householdId == null) {
            return List.of();
        }
        return parkingContractRepository.findByHouseholdIdWithDetails(householdId)
                .stream()
                .map(this::toContractResponse)
                .toList();
    }

    private String normalizeLicensePlate(String plate) {
        return plate.trim().toUpperCase().replaceAll("\\s+", "");
    }

    private String trimNullable(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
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
