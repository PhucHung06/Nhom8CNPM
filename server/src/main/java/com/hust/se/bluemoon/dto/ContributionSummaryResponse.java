package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ContributionSummaryResponse {
    private String campaignPeriod;
    private BigDecimal totalAmount;
    private long totalTransactions;
    private long totalParticipatingHouseholds;
    private List<FundSummaryItem> funds;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class FundSummaryItem {
        private Integer feeItemId;
        private String feeName;
        private long householdCount;
        private long transactionCount;
        private BigDecimal totalAmount;
    }
}
