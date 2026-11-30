package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.FeeItemRequest;
import com.hust.se.bluemoon.dto.FeeItemResponse;
import com.hust.se.bluemoon.dto.VoluntaryContributionRequest;
import com.hust.se.bluemoon.dto.VoluntaryContributionResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class FeeService {

    private final FeeItemRepository feeItemRepository;
    private final VoluntaryContributionRepository voluntaryContributionRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final HouseholdRepository householdRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    @Transactional(readOnly = true)
    public List<FeeItemResponse> searchFees(String keyword, FeeType feeType, Boolean isActive) {
        return feeItemRepository.searchFees(keyword, feeType, isActive)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public FeeItemResponse getFeeById(Integer id) {
        FeeItem fee = feeItemRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy khoản thu có ID: " + id));
        return toResponse(fee);
    }

    @Transactional
    @LogAudit(action = "CREATE_FEE_ITEM", targetTable = "fee_items")
    public FeeItemResponse createFee(FeeItemRequest request) {
        String normalizedName = request.getFeeName().trim();
        Optional<FeeItem> existingOpt = feeItemRepository.findByFeeNameIgnoreCase(normalizedName);

        if (existingOpt.isPresent()) {
            FeeItem existing = existingOpt.get();
            if (!Boolean.TRUE.equals(existing.getIsDeleted())) {
                throw BusinessException.conflict("Tên khoản thu '" + normalizedName + "' đã tồn tại");
            }
            // Khôi phục bản ghi đã xóa mềm để không vướng ràng buộc UNIQUE(fee_name)
            existing.setFeeName(normalizedName);
            existing.setFeeType(request.getFeeType());
            existing.setUnitPrice(request.getUnitPrice().setScale(2, RoundingMode.HALF_UP));
            existing.setUnit(request.getUnit());
            existing.setDescription(trimNullable(request.getDescription()));
            existing.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
            existing.setIsDeleted(false);
            return toResponse(feeItemRepository.save(existing));
        }

        FeeItem fee = FeeItem.builder()
                .feeName(normalizedName)
                .feeType(request.getFeeType())
                .unitPrice(request.getUnitPrice().setScale(2, RoundingMode.HALF_UP))
                .unit(request.getUnit())
                .description(trimNullable(request.getDescription()))
                .isActive(request.getIsActive() != null ? request.getIsActive() : true)
                .isDeleted(false)
                .build();

        return toResponse(feeItemRepository.save(fee));
    }

    @Transactional
    @LogAudit(action = "UPDATE_FEE_ITEM", targetTable = "fee_items")
    public FeeItemResponse updateFee(Integer id, FeeItemRequest request) {
        FeeItem fee = feeItemRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy khoản thu có ID: " + id));

        if (isFeeLocked(fee)) {
            throw BusinessException.conflict(
                    "Khoản thu '" + fee.getFeeName() + "' đã phát sinh thu tiền, không thể chỉnh sửa");
        }

        String normalizedName = request.getFeeName().trim();
        if (feeItemRepository.existsByFeeNameIgnoreCaseAndIdNotAndIsDeletedFalse(normalizedName, id)) {
            throw BusinessException.conflict("Tên khoản thu '" + normalizedName + "' đã được sử dụng");
        }
        Optional<FeeItem> conflictSoftDeleted = feeItemRepository.findByFeeNameIgnoreCase(normalizedName);
        if (conflictSoftDeleted.isPresent() && !conflictSoftDeleted.get().getId().equals(id)) {
            throw BusinessException.conflict("Tên khoản thu '" + normalizedName + "' đã tồn tại trong lịch sử hệ thống");
        }

        fee.setFeeName(normalizedName);
        fee.setFeeType(request.getFeeType());
        fee.setUnitPrice(request.getUnitPrice().setScale(2, RoundingMode.HALF_UP));
        fee.setUnit(request.getUnit());
        fee.setDescription(trimNullable(request.getDescription()));
        if (request.getIsActive() != null) {
            fee.setIsActive(request.getIsActive());
        }

        return toResponse(feeItemRepository.save(fee));
    }

    @Transactional
    @LogAudit(action = "SOFT_DELETE_FEE_ITEM", targetTable = "fee_items")
    public void softDeleteFee(Integer id) {
        FeeItem fee = feeItemRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy khoản thu có ID: " + id));

        if (isFeeLocked(fee)) {
            throw BusinessException.conflict(
                    "Khoản thu '" + fee.getFeeName() + "' đã phát sinh thu tiền, không thể xóa");
        }

        fee.setIsDeleted(true);
        fee.setIsActive(false);
        feeItemRepository.save(fee);
    }

    @Transactional(readOnly = true)
    public List<VoluntaryContributionResponse> getContributionsByFee(Integer feeId) {
        FeeItem fee = feeItemRepository.findByIdAndIsDeletedFalse(feeId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy khoản thu có ID: " + feeId));
        if (fee.getFeeType() != FeeType.VOLUNTARY) {
            throw BusinessException.badRequest("Khoản thu '" + fee.getFeeName() + "' không phải là quỹ tự nguyện");
        }
        return voluntaryContributionRepository.findByFeeItemIdWithDetails(feeId)
                .stream()
                .map(this::toContributionResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "RECORD_VOLUNTARY_CONTRIBUTION", targetTable = "voluntary_contributions")
    public VoluntaryContributionResponse recordContribution(Integer feeId, VoluntaryContributionRequest request) {
        FeeItem fee = feeItemRepository.findByIdAndIsDeletedFalse(feeId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy khoản thu có ID: " + feeId));
        if (fee.getFeeType() != FeeType.VOLUNTARY) {
            throw BusinessException.badRequest("Chỉ được ghi nhận đóng góp cho khoản thu tự nguyện (VOLUNTARY)");
        }
        if (!Boolean.TRUE.equals(fee.getIsActive())) {
            throw BusinessException.badRequest("Quỹ tự nguyện '" + fee.getFeeName() + "' đang tạm ngưng áp dụng");
        }

        Household household = householdRepository.findByIdAndIsDeletedFalse(request.getHouseholdId())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hộ gia đình có ID: " + request.getHouseholdId()));
        if (household.getStatus() != HouseholdStatus.ACTIVE) {
            throw BusinessException.badRequest("Chỉ được ghi nhận đóng góp cho hộ gia đình đang cư trú (ACTIVE)");
        }

        BigDecimal normalizedAmount = request.getAmount().setScale(2, RoundingMode.HALF_UP);
        if (normalizedAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw BusinessException.badRequest("Số tiền đóng góp phải lớn hơn hoặc bằng 0");
        }

        LocalDate contributionDate = request.getContributionDate() != null ? request.getContributionDate() : LocalDate.now();
        PaymentMethod paymentMethod = request.getPaymentMethod() != null ? request.getPaymentMethod() : PaymentMethod.CASH;

        User current = authService.getCurrentAuthenticatedUser();
        User collector = userRepository.findByIdAndIsDeletedFalse(current.getId())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tài khoản người thu"));

        Optional<VoluntaryContribution> existingOpt = voluntaryContributionRepository
                .findByFeeItemIdAndHouseholdId(feeId, household.getId());

        if (existingOpt.isPresent()) {
            VoluntaryContribution existing = existingOpt.get();
            if (!Boolean.TRUE.equals(existing.getIsDeleted())) {
                throw BusinessException.conflict(
                        "Hộ gia đình căn hộ " + household.getApartment().getApartmentCode()
                                + " đã được ghi nhận đóng góp cho quỹ '" + fee.getFeeName() + "'");
            }
            existing.setAmount(normalizedAmount);
            existing.setContributionDate(contributionDate);
            existing.setPaymentMethod(paymentMethod);
            existing.setCollectedBy(collector);
            existing.setNote(trimNullable(request.getNote()));
            existing.setIsDeleted(false);
            return toContributionResponse(voluntaryContributionRepository.save(existing));
        }

        VoluntaryContribution contribution = VoluntaryContribution.builder()
                .feeItem(fee)
                .household(household)
                .amount(normalizedAmount)
                .contributionDate(contributionDate)
                .paymentMethod(paymentMethod)
                .collectedBy(collector)
                .note(trimNullable(request.getNote()))
                .isDeleted(false)
                .build();

        return toContributionResponse(voluntaryContributionRepository.save(contribution));
    }

    @Transactional
    @LogAudit(action = "DELETE_VOLUNTARY_CONTRIBUTION", targetTable = "voluntary_contributions")
    public void softDeleteContribution(Integer contributionId) {
        VoluntaryContribution contribution = voluntaryContributionRepository.findByIdAndIsDeletedFalse(contributionId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy bản ghi đóng góp có ID: " + contributionId));
        contribution.setIsDeleted(true);
        voluntaryContributionRepository.save(contribution);
    }

    @Transactional(readOnly = true)
    public List<VoluntaryContributionResponse> getResidentContributions(Integer householdId) {
        if (householdId == null) {
            return List.of();
        }
        return voluntaryContributionRepository.findByHouseholdIdWithDetails(householdId)
                .stream()
                .map(this::toContributionResponse)
                .toList();
    }

    private boolean isFeeLocked(FeeItem fee) {
        if (fee.getFeeType() == FeeType.VOLUNTARY) {
            return voluntaryContributionRepository.existsByFeeItemIdAndIsDeletedFalse(fee.getId());
        }
        return invoiceItemRepository.existsActiveInvoiceItemByNameAndType(fee.getFeeName(), InvoiceItemType.FEE);
    }

    private String trimNullable(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private FeeItemResponse toResponse(FeeItem f) {
        boolean locked = isFeeLocked(f);
        long contributionCount = 0L;
        BigDecimal totalCollectedAmount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        if (f.getFeeType() == FeeType.VOLUNTARY) {
            contributionCount = voluntaryContributionRepository.countByFeeItemIdAndIsDeletedFalse(f.getId());
            BigDecimal sum = voluntaryContributionRepository.sumAmountByFeeItemIdAndIsDeletedFalse(f.getId());
            totalCollectedAmount = (sum != null ? sum : BigDecimal.ZERO).setScale(2, RoundingMode.HALF_UP);
        }

        return FeeItemResponse.builder()
                .id(f.getId())
                .feeName(f.getFeeName())
                .feeType(f.getFeeType().name())
                .unitPrice(f.getUnitPrice())
                .unit(f.getUnit().name())
                .description(f.getDescription())
                .isActive(f.getIsActive())
                .locked(locked)
                .contributionCount(contributionCount)
                .totalCollectedAmount(totalCollectedAmount)
                .createdAt(f.getCreatedAt())
                .build();
    }

    private VoluntaryContributionResponse toContributionResponse(VoluntaryContribution vc) {
        return VoluntaryContributionResponse.builder()
                .id(vc.getId())
                .feeItemId(vc.getFeeItem().getId())
                .feeName(vc.getFeeItem().getFeeName())
                .householdId(vc.getHousehold().getId())
                .apartmentCode(vc.getHousehold().getApartment().getApartmentCode())
                .headName(vc.getHousehold().getHeadName())
                .amount(vc.getAmount())
                .contributionDate(vc.getContributionDate())
                .paymentMethod(vc.getPaymentMethod().name())
                .collectedById(vc.getCollectedBy() != null ? vc.getCollectedBy().getId() : null)
                .collectedByName(vc.getCollectedBy() != null ? vc.getCollectedBy().getFullName() : null)
                .note(vc.getNote())
                .createdAt(vc.getCreatedAt())
                .build();
    }
}
