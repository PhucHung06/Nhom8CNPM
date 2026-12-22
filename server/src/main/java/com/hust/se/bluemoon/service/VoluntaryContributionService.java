package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.ContributionSummaryResponse;
import com.hust.se.bluemoon.dto.VoluntaryContributionRequest;
import com.hust.se.bluemoon.dto.VoluntaryContributionResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.FeeItemRepository;
import com.hust.se.bluemoon.repository.HouseholdRepository;
import com.hust.se.bluemoon.repository.UserRepository;
import com.hust.se.bluemoon.repository.VoluntaryContributionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class VoluntaryContributionService {

    private static final DateTimeFormatter PERIOD_FMT = DateTimeFormatter.ofPattern("yyyy-MM");

    private final VoluntaryContributionRepository contributionRepository;
    private final FeeItemRepository feeItemRepository;
    private final HouseholdRepository householdRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    @Transactional(readOnly = true)
    public List<VoluntaryContributionResponse> search(
            Integer feeItemId, Integer householdId, String campaignPeriod, String keyword) {
        String normPeriod = (campaignPeriod != null && !campaignPeriod.isBlank()) ? campaignPeriod.trim() : null;
        String normKeyword = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        return contributionRepository.searchContributions(feeItemId, householdId, normPeriod, normKeyword)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ContributionSummaryResponse getSummary(String campaignPeriod) {
        String normPeriod = (campaignPeriod != null && !campaignPeriod.isBlank()) ? campaignPeriod.trim() : null;
        List<FeeItem> voluntaryFunds = feeItemRepository
                .findByFeeTypeAndIsActiveTrueAndIsDeletedFalseOrderByIdAsc(FeeType.VOLUNTARY);
        List<VoluntaryContribution> contributions = contributionRepository.findActiveForSummary(normPeriod);

        Map<Integer, List<VoluntaryContribution>> byFund = new HashMap<>();
        Set<Integer> allHouseholdIds = new HashSet<>();
        BigDecimal grandTotal = BigDecimal.ZERO;

        for (VoluntaryContribution c : contributions) {
            byFund.computeIfAbsent(c.getFeeItem().getId(), k -> new ArrayList<>()).add(c);
            allHouseholdIds.add(c.getHousehold().getId());
            grandTotal = grandTotal.add(c.getAmount());
        }

        List<ContributionSummaryResponse.FundSummaryItem> fundItems = new ArrayList<>();
        for (FeeItem fund : voluntaryFunds) {
            List<VoluntaryContribution> list = byFund.getOrDefault(fund.getId(), List.of());
            long hhCount = list.stream().map(c -> c.getHousehold().getId()).distinct().count();
            BigDecimal sum = list.stream()
                    .map(VoluntaryContribution::getAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
                    .setScale(2, RoundingMode.HALF_UP);
            fundItems.add(ContributionSummaryResponse.FundSummaryItem.builder()
                    .feeItemId(fund.getId())
                    .feeName(fund.getFeeName())
                    .householdCount(hhCount)
                    .transactionCount(list.size())
                    .totalAmount(sum)
                    .build());
        }

        return ContributionSummaryResponse.builder()
                .campaignPeriod(normPeriod)
                .totalAmount(grandTotal.setScale(2, RoundingMode.HALF_UP))
                .totalTransactions(contributions.size())
                .totalParticipatingHouseholds(allHouseholdIds.size())
                .funds(fundItems)
                .build();
    }

    @Transactional
    @LogAudit(action = "CREATE_CONTRIBUTION", targetTable = "voluntary_contributions")
    public VoluntaryContributionResponse create(VoluntaryContributionRequest request) {
        FeeItem feeItem = feeItemRepository.findByIdAndIsDeletedFalse(request.getFeeItemId())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy quỹ đóng góp có ID: " + request.getFeeItemId()));
        if (feeItem.getFeeType() != FeeType.VOLUNTARY) {
            throw BusinessException.badRequest("Chỉ được ghi nhận đóng góp vào các khoản thu tự nguyện (VOLUNTARY)");
        }
        if (!Boolean.TRUE.equals(feeItem.getIsActive())) {
            throw BusinessException.badRequest("Quỹ đóng góp '" + feeItem.getFeeName() + "' hiện đã ngừng áp dụng");
        }

        Household household = householdRepository.findByIdAndIsDeletedFalse(request.getHouseholdId())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hộ gia đình có ID: " + request.getHouseholdId()));
        if (household.getStatus() != HouseholdStatus.ACTIVE) {
            throw BusinessException.badRequest("Chỉ được ghi nhận đóng góp cho hộ gia đình đang cư trú");
        }

        LocalDate date = request.getContributionDate() != null ? request.getContributionDate() : LocalDate.now();
        String period = (request.getCampaignPeriod() != null && !request.getCampaignPeriod().isBlank())
                ? request.getCampaignPeriod().trim()
                : date.format(PERIOD_FMT);
        String method = (request.getPaymentMethod() != null && !request.getPaymentMethod().isBlank())
                ? request.getPaymentMethod().trim().toUpperCase()
                : "CASH";

        User current = authService.getCurrentAuthenticatedUser();
        User collector = userRepository.findByIdAndIsDeletedFalse(current.getId()).orElse(null);

        VoluntaryContribution saved = contributionRepository.save(VoluntaryContribution.builder()
                .feeItem(feeItem)
                .household(household)
                .amount(request.getAmount().setScale(2, RoundingMode.HALF_UP))
                .contributionDate(date)
                .campaignPeriod(period)
                .paymentMethod(method)
                .collectedBy(collector)
                .note(request.getNote() != null && !request.getNote().isBlank() ? request.getNote().trim() : null)
                .isDeleted(false)
                .build());

        return toResponse(saved);
    }

    @Transactional
    @LogAudit(action = "DELETE_CONTRIBUTION", targetTable = "voluntary_contributions")
    public void softDelete(Integer id) {
        VoluntaryContribution vc = contributionRepository.findByIdAndIsDeletedFalse(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy bản ghi đóng góp có ID: " + id));
        vc.setIsDeleted(true);
        contributionRepository.save(vc);
    }

    private VoluntaryContributionResponse toResponse(VoluntaryContribution vc) {
        return VoluntaryContributionResponse.builder()
                .id(vc.getId())
                .feeItemId(vc.getFeeItem().getId())
                .feeName(vc.getFeeItem().getFeeName())
                .householdId(vc.getHousehold().getId())
                .apartmentCode(vc.getHousehold().getApartment().getApartmentCode())
                .headName(vc.getHousehold().getHeadName())
                .amount(vc.getAmount())
                .contributionDate(vc.getContributionDate())
                .campaignPeriod(vc.getCampaignPeriod())
                .paymentMethod(vc.getPaymentMethod())
                .collectedByName(vc.getCollectedBy() != null ? vc.getCollectedBy().getFullName() : null)
                .note(vc.getNote())
                .createdAt(vc.getCreatedAt())
                .build();
    }
}
