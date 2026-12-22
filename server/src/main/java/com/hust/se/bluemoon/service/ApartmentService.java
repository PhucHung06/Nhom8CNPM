package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.ApartmentRequest;
import com.hust.se.bluemoon.dto.ApartmentResponse;
import com.hust.se.bluemoon.entity.Apartment;
import com.hust.se.bluemoon.entity.ApartmentStatus;
import com.hust.se.bluemoon.entity.Household;
import com.hust.se.bluemoon.entity.HouseholdStatus;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.ApartmentRepository;
import com.hust.se.bluemoon.repository.HouseholdRepository;
import com.hust.se.bluemoon.repository.ResidentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ApartmentService {

    private static final int MIN_FLOOR = 1;
    private static final int MAX_FLOOR = 30;
    private static final BigDecimal MAX_FLOOR_AREA = new BigDecimal("450");

    private final ApartmentRepository apartmentRepository;
    private final HouseholdRepository householdRepository;
    private final ResidentRepository residentRepository;

    private record FloorZoneSpec(String zoneName, String prefix, int maxUnitsPerFloor) {}

    @Transactional(readOnly = true)
    public List<ApartmentResponse> searchApartments(String keyword, ApartmentStatus status, Integer floor) {
        List<Apartment> apartments = apartmentRepository.searchApartments(keyword, status, floor);
        if (apartments.isEmpty()) {
            return List.of();
        }
        Map<Integer, Household> activeHouseholdByAptId = new HashMap<>();
        for (Household h : householdRepository.searchHouseholds(null, HouseholdStatus.ACTIVE)) {
            if (h.getApartment() != null) {
                activeHouseholdByAptId.put(h.getApartment().getId(), h);
            }
        }
        Map<Integer, Long> residentCountByHouseholdId = new HashMap<>();
        for (Object[] row : residentRepository.countActiveGroupByHousehold()) {
            residentCountByHouseholdId.put((Integer) row[0], (Long) row[1]);
        }
        return apartments.stream()
                .map(apt -> toResponse(
                        apt,
                        Optional.ofNullable(activeHouseholdByAptId.get(apt.getId())),
                        residentCountByHouseholdId))
                .toList();
    }

    @Transactional(readOnly = true)
    public ApartmentResponse getApartmentById(Integer id) {
        Apartment apartment = apartmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy căn hộ có ID: " + id));
        return toResponse(apartment);
    }

    @Transactional
    @LogAudit(action = "CREATE_APARTMENT", targetTable = "apartments")
    public ApartmentResponse createApartment(ApartmentRequest request) {
        String code = normalizeAndValidateCode(request.getApartmentCode());
        BigDecimal areaValue = parseAndValidateSingleArea(request.getArea());
        FloorZoneSpec spec = validateCodeAndZone(code, request.getFloor());

        if (apartmentRepository.existsByApartmentCodeAndIsDeletedFalse(code)) {
            throw BusinessException.conflict("Mã căn hộ '" + code + "' đã tồn tại trong tòa nhà");
        }

        long existingCount = apartmentRepository.countByFloorAndIsDeletedFalse(request.getFloor());
        if (existingCount >= spec.maxUnitsPerFloor()) {
            throw BusinessException.badRequest(
                    String.format("Tầng %d (%s) đã đủ tối đa %d phòng, không thể thêm phòng mới",
                            request.getFloor(), spec.zoneName(), spec.maxUnitsPerFloor())
            );
        }

        BigDecimal currentFloorArea = toBigDecimal(apartmentRepository.sumAreaByFloor(request.getFloor()));
        if (currentFloorArea.add(areaValue).compareTo(MAX_FLOOR_AREA) > 0) {
            throw BusinessException.badRequest(
                    String.format("Tổng diện tích tầng %d (%s m²) vượt quá diện tích sàn %s m²",
                            request.getFloor(), currentFloorArea.add(areaValue), MAX_FLOOR_AREA)
            );
        }

        Apartment apartment = Apartment.builder()
                .apartmentCode(code)
                .floor(request.getFloor())
                .area(request.getArea())
                .status(request.getStatus() != null ? request.getStatus() : ApartmentStatus.AVAILABLE)
                .isDeleted(false)
                .build();

        return toResponse(apartmentRepository.save(apartment));
    }

    @Transactional
    @LogAudit(action = "BATCH_CREATE_APARTMENTS", targetTable = "apartments")
    public List<ApartmentResponse> batchCreateApartments(List<ApartmentRequest> requests) {
        if (requests == null || requests.isEmpty()) {
            throw BusinessException.badRequest("Danh sách căn hộ cần khởi tạo đang trống");
        }

        List<Apartment> createdList = new ArrayList<>();
        Set<String> seenCodes = new HashSet<>();
        Map<Integer, Long> floorCountMap = new HashMap<>();
        Map<Integer, BigDecimal> floorAreaMap = new HashMap<>();

        for (ApartmentRequest req : requests) {
            String code = normalizeAndValidateCode(req.getApartmentCode());
            BigDecimal areaValue = parseAndValidateSingleArea(req.getArea());
            FloorZoneSpec spec = validateCodeAndZone(code, req.getFloor());

            if (!seenCodes.add(code) || apartmentRepository.existsByApartmentCodeAndIsDeletedFalse(code)) {
                continue;
            }

            int floor = req.getFloor();
            long currentCount = floorCountMap.computeIfAbsent(
                    floor, apartmentRepository::countByFloorAndIsDeletedFalse);
            if (currentCount + 1 > spec.maxUnitsPerFloor()) {
                throw BusinessException.badRequest(
                        String.format("Tầng %d (%s) vượt quá giới hạn tối đa %d phòng",
                                floor, spec.zoneName(), spec.maxUnitsPerFloor())
                );
            }

            BigDecimal currentArea = floorAreaMap.computeIfAbsent(
                    floor, f -> toBigDecimal(apartmentRepository.sumAreaByFloor(f)));
            BigDecimal nextArea = currentArea.add(areaValue);
            if (nextArea.compareTo(MAX_FLOOR_AREA) > 0) {
                throw BusinessException.badRequest(
                        String.format("Tổng diện tích tầng %d (%s m²) vượt quá diện tích sàn %s m²",
                                floor, nextArea, MAX_FLOOR_AREA)
                );
            }

            floorCountMap.put(floor, currentCount + 1);
            floorAreaMap.put(floor, nextArea);

            createdList.add(Apartment.builder()
                    .apartmentCode(code)
                    .floor(floor)
                    .area(req.getArea())
                    .status(req.getStatus() != null ? req.getStatus() : ApartmentStatus.AVAILABLE)
                    .isDeleted(false)
                    .build());
        }

        return apartmentRepository.saveAll(createdList)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "UPDATE_APARTMENT", targetTable = "apartments")
    public ApartmentResponse updateApartment(Integer id, ApartmentRequest request) {
        Apartment apartment = apartmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy căn hộ có ID: " + id));

        String newCode = normalizeAndValidateCode(request.getApartmentCode());
        BigDecimal areaValue = parseAndValidateSingleArea(request.getArea());
        FloorZoneSpec spec = validateCodeAndZone(newCode, request.getFloor());

        if (apartmentRepository.existsByApartmentCodeAndIdNotAndIsDeletedFalse(newCode, id)) {
            throw BusinessException.conflict("Mã căn hộ '" + newCode + "' đã được sử dụng");
        }

        long otherCount = apartmentRepository.countByFloorAndIdNotAndIsDeletedFalse(request.getFloor(), id);
        if (otherCount >= spec.maxUnitsPerFloor()) {
            throw BusinessException.badRequest(
                    String.format("Tầng %d (%s) đã đủ tối đa %d phòng",
                            request.getFloor(), spec.zoneName(), spec.maxUnitsPerFloor())
            );
        }

        BigDecimal otherArea = toBigDecimal(apartmentRepository.sumAreaByFloorExcludingId(request.getFloor(), id));
        if (otherArea.add(areaValue).compareTo(MAX_FLOOR_AREA) > 0) {
            throw BusinessException.badRequest(
                    String.format("Tổng diện tích tầng %d (%s m²) vượt quá diện tích sàn %s m²",
                            request.getFloor(), otherArea.add(areaValue), MAX_FLOOR_AREA)
            );
        }

        apartment.setApartmentCode(newCode);
        apartment.setFloor(request.getFloor());
        apartment.setArea(request.getArea());
        if (request.getStatus() != null) {
            boolean hasActiveHousehold = householdRepository
                    .existsByApartmentIdAndStatusAndIsDeletedFalse(id, HouseholdStatus.ACTIVE);
            if (request.getStatus() == ApartmentStatus.AVAILABLE && hasActiveHousehold) {
                throw BusinessException.badRequest("Căn hộ đang có hộ gia đình cư trú, hãy thực hiện Move-out trước");
            }
            apartment.setStatus(request.getStatus());
        }

        return toResponse(apartmentRepository.save(apartment));
    }

    @Transactional
    @LogAudit(action = "SOFT_DELETE_APARTMENT", targetTable = "apartments")
    public void softDeleteApartment(Integer id) {
        Apartment apartment = apartmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy căn hộ có ID: " + id));

        if (apartment.getStatus() == ApartmentStatus.OCCUPIED
                || householdRepository.existsByApartmentIdAndStatusAndIsDeletedFalse(id, HouseholdStatus.ACTIVE)) {
            throw BusinessException.badRequest("Không thể xóa căn hộ đang có hộ gia đình cư trú (OCCUPIED)");
        }

        apartment.setIsDeleted(true);
        apartmentRepository.save(apartment);
    }

    private String normalizeAndValidateCode(String rawCode) {
        if (rawCode == null || rawCode.trim().isEmpty()) {
            throw BusinessException.badRequest("Mã căn hộ / phòng không được để trống");
        }
        return rawCode.trim().toUpperCase();
    }

    private BigDecimal parseAndValidateSingleArea(Number area) {
        if (area == null) {
            throw BusinessException.badRequest("Diện tích phòng không được để trống");
        }
        BigDecimal areaValue = new BigDecimal(area.toString());
        if (areaValue.compareTo(BigDecimal.ZERO) <= 0 || areaValue.compareTo(MAX_FLOOR_AREA) > 0) {
            throw BusinessException.badRequest("Diện tích phòng phải lớn hơn 0 và không vượt quá 450 m²");
        }
        return areaValue;
    }

    private FloorZoneSpec getFloorZoneSpec(Integer floor) {
        if (floor == null || floor < MIN_FLOOR || floor > MAX_FLOOR) {
            throw BusinessException.badRequest("Số tầng của chung cư BlueMoon phải nằm trong khoảng từ 1 đến 30");
        }
        if (floor == 1) {
            return new FloorZoneSpec("Tầng 1 (Kiot thương mại)", "K01", 4);
        }
        if (floor <= 5) {
            return new FloorZoneSpec("Tầng 2–5 (Khối đế)", String.format("D%02d", floor), 4);
        }
        if (floor <= 29) {
            return new FloorZoneSpec("Tầng 6–29 (Căn hộ nhà ở)", String.format("P%02d", floor), 5);
        }
        return new FloorZoneSpec("Tầng 30 (Penthouse)", "PH30", 2);
    }

    private FloorZoneSpec validateCodeAndZone(String code, Integer floor) {
        FloorZoneSpec spec = getFloorZoneSpec(floor);

        if (!code.matches("^" + spec.prefix() + "\\d{2}$")) {
            throw BusinessException.badRequest(
                    String.format("%s yêu cầu mã phòng theo định dạng %s01 – %s%02d",
                            spec.zoneName(), spec.prefix(), spec.prefix(), spec.maxUnitsPerFloor())
            );
        }

        int roomIndex = Integer.parseInt(code.substring(spec.prefix().length()));
        if (roomIndex < 1 || roomIndex > spec.maxUnitsPerFloor()) {
            throw BusinessException.badRequest(
                    String.format("%s chỉ cho phép số thứ tự phòng từ 01 đến %02d (VD: %s01 – %s%02d)",
                            spec.zoneName(), spec.maxUnitsPerFloor(),
                            spec.prefix(), spec.prefix(), spec.maxUnitsPerFloor())
            );
        }

        return spec;
    }

    private BigDecimal toBigDecimal(Number value) {
        return value == null ? BigDecimal.ZERO : new BigDecimal(value.toString());
    }

    private ApartmentResponse toResponse(Apartment apartment) {
        Optional<Household> activeHousehold = householdRepository
                .findByApartmentIdAndStatusAndIsDeletedFalse(apartment.getId(), HouseholdStatus.ACTIVE);
        return toResponse(apartment, activeHousehold, null);
    }

    private ApartmentResponse toResponse(
            Apartment apartment,
            Optional<Household> activeHousehold,
            Map<Integer, Long> residentCountByHouseholdId) {
        Integer householdId = null;
        String headName = null;
        String headPhone = null;
        long residentCount = 0;

        if (activeHousehold.isPresent()) {
            Household h = activeHousehold.get();
            householdId = h.getId();
            headName = h.getHeadName();
            headPhone = h.getPhone();
            residentCount = residentCountByHouseholdId != null
                    ? residentCountByHouseholdId.getOrDefault(h.getId(), 0L)
                    : residentRepository.countByHouseholdIdAndIsDeletedFalseAndIsActiveTrue(h.getId());
        }

        return ApartmentResponse.builder()
                .id(apartment.getId())
                .apartmentCode(apartment.getApartmentCode())
                .floor(apartment.getFloor())
                .area(apartment.getArea())
                .status(apartment.getStatus().name())
                .activeHouseholdId(householdId)
                .headName(headName)
                .headPhone(headPhone)
                .residentCount(residentCount)
                .createdAt(apartment.getCreatedAt())
                .build();
    }
}