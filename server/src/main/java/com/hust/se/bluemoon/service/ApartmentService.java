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
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ApartmentService {

    private static final int MIN_FLOOR = 1;
    private static final int MAX_FLOOR = 30;
    private static final BigDecimal MAX_FLOOR_AREA = new BigDecimal("450");

    private final ApartmentRepository apartmentRepository;
    private final HouseholdRepository householdRepository;
    private final ResidentRepository residentRepository;

    @Transactional(readOnly = true)
    public List<ApartmentResponse> searchApartments(String keyword, ApartmentStatus status, Integer floor) {
        return apartmentRepository.searchApartments(keyword, status, floor)
                .stream()
                .map(this::toResponse)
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
        validateApartmentRule(code, request.getFloor(), request.getArea());

        if (apartmentRepository.existsByApartmentCodeAndIsDeletedFalse(code)) {
            throw BusinessException.conflict("Mã căn hộ '" + code + "' đã tồn tại trong tòa nhà");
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
    @LogAudit(action = "UPDATE_APARTMENT", targetTable = "apartments")
    public ApartmentResponse updateApartment(Integer id, ApartmentRequest request) {
        Apartment apartment = apartmentRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy căn hộ có ID: " + id));

        String newCode = normalizeAndValidateCode(request.getApartmentCode());
        validateApartmentRule(newCode, request.getFloor(), request.getArea());

        if (apartmentRepository.existsByApartmentCodeAndIdNotAndIsDeletedFalse(newCode, id)) {
            throw BusinessException.conflict("Mã căn hộ '" + newCode + "' đã được sử dụng");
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

    private void validateApartmentRule(String code, Integer floor, Number area) {
        if (floor == null || floor < MIN_FLOOR || floor > MAX_FLOOR) {
            throw BusinessException.badRequest("Số tầng của chung cư BlueMoon phải nằm trong khoảng từ 1 đến 30");
        }

        if (area == null) {
            throw BusinessException.badRequest("Diện tích phòng không được để trống");
        }
        BigDecimal areaValue = new BigDecimal(area.toString());
        if (areaValue.compareTo(BigDecimal.ZERO) <= 0 || areaValue.compareTo(MAX_FLOOR_AREA) > 0) {
            throw BusinessException.badRequest("Diện tích phòng phải lớn hơn 0 và không vượt quá 450 m²");
        }

        String expectedPrefix;
        String zoneName;

        if (floor == 1) {
            expectedPrefix = "K01";
            zoneName = "Tầng 1 (Kiot thương mại)";
        } else if (floor <= 5) {
            expectedPrefix = String.format("D%02d", floor);
            zoneName = "Tầng 2–5 (Khối đế)";
        } else if (floor <= 29) {
            expectedPrefix = String.format("P%02d", floor);
            zoneName = "Tầng 6–29 (Căn hộ nhà ở)";
        } else {
            expectedPrefix = "PH30";
            zoneName = "Tầng 30 (Penthouse)";
        }

        if (!code.matches("^" + expectedPrefix + "(0[1-9]|[1-9][0-9])$")) {
            throw BusinessException.badRequest(
                    String.format("%s yêu cầu mã phòng theo định dạng %sXX (VD: %s01)",
                            zoneName, expectedPrefix, expectedPrefix)
            );
        }
    }

    private ApartmentResponse toResponse(Apartment apartment) {
        Optional<Household> activeHousehold = householdRepository
                .findByApartmentIdAndStatusAndIsDeletedFalse(apartment.getId(), HouseholdStatus.ACTIVE);

        Integer householdId = null;
        String headName = null;
        String headPhone = null;
        long residentCount = 0;

        if (activeHousehold.isPresent()) {
            Household h = activeHousehold.get();
            householdId = h.getId();
            headName = h.getHeadName();
            headPhone = h.getPhone();
            residentCount = residentRepository.countByHouseholdIdAndIsDeletedFalseAndIsActiveTrue(h.getId());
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

    @Transactional
    @LogAudit(action = "BATCH_CREATE_APARTMENTS", targetTable = "apartments")
    public List<ApartmentResponse> batchCreateApartments(List<ApartmentRequest> requests) {
        if (requests == null || requests.isEmpty()) {
            throw BusinessException.badRequest("Danh sách căn hộ cần khởi tạo đang trống");
        }

        List<Apartment> createdList = new java.util.ArrayList<>();
        java.util.Set<String> seenCodes = new java.util.HashSet<>();

        for (ApartmentRequest req : requests) {
            String code = normalizeAndValidateCode(req.getApartmentCode());
            validateApartmentRule(code, req.getFloor(), req.getArea());

            // Bỏ qua nếu trùng trong chính danh sách gửi lên hoặc đã tồn tại trong DB
            if (!seenCodes.add(code) || apartmentRepository.existsByApartmentCodeAndIsDeletedFalse(code)) {
                continue;
            }

            Apartment apartment = Apartment.builder()
                    .apartmentCode(code)
                    .floor(req.getFloor())
                    .area(req.getArea())
                    .status(req.getStatus() != null ? req.getStatus() : ApartmentStatus.AVAILABLE)
                    .isDeleted(false)
                    .build();

            createdList.add(apartment);
        }

        return apartmentRepository.saveAll(createdList)
                .stream()
                .map(this::toResponse)
                .toList();
    }
}