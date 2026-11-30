package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VoluntaryContributionResponse {
    private Integer id;
    private Integer feeItemId;
    private String feeName;
    private Integer householdId;
    private String apartmentCode;
    private String headName;
    private BigDecimal amount;
    private LocalDate contributionDate;
    private String paymentMethod;
    private Integer collectedById;
    private String collectedByName;
    private String note;
    private LocalDateTime createdAt;
}
