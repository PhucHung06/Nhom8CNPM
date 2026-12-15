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
public class DashboardSummaryResponse {
    private long totalApartments;
    private long occupiedApartments;
    private long availableApartments;
    private double occupancyRate;
    private long activeHouseholds;
    private long totalResidents;
    private long totalVehicles;
    private long pendingComplaints;
    private long totalInvoices;
    private long paidInvoices;
    private long unpaidInvoices;
    private BigDecimal totalBilledAmount;
    private BigDecimal totalCollectedAmount;
    private BigDecimal totalDebtAmount;
    private double collectionRate;
}