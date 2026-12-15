package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RevenueByPeriodResponse {
    private String billingPeriod;
    private long totalInvoices;
    private long paidInvoices;
    private BigDecimal billedAmount;
    private BigDecimal collectedAmount;
    private BigDecimal debtAmount;
}