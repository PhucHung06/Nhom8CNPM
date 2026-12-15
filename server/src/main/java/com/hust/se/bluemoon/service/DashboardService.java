package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.dto.DashboardSummaryResponse;
import com.hust.se.bluemoon.dto.RevenueByPeriodResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ApartmentRepository apartmentRepository;
    private final HouseholdRepository householdRepository;
    private final ResidentRepository residentRepository;
    private final VehicleRepository vehicleRepository;
    private final ComplaintRepository complaintRepository;
    private final InvoiceRepository invoiceRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(String billingPeriod) {
        long totalApartments = apartmentRepository.countByIsDeletedFalse();
        long occupiedApartments = apartmentRepository.countByStatusAndIsDeletedFalse(ApartmentStatus.OCCUPIED);
        long availableApartments = apartmentRepository.countByStatusAndIsDeletedFalse(ApartmentStatus.AVAILABLE);
        double occupancyRate = totalApartments > 0
                ? round2((occupiedApartments * 100.0) / totalApartments)
                : 0.0;

        long activeHouseholds = householdRepository.countByStatusAndIsDeletedFalse(HouseholdStatus.ACTIVE);
        long totalResidents = residentRepository.countByIsDeletedFalseAndIsActiveTrue();
        long totalVehicles = vehicleRepository.countByIsDeletedFalse();
        long pendingComplaints = complaintRepository.countByStatusAndIsDeletedFalse(ComplaintStatus.PENDING);

        List<Invoice> invoices = invoiceRepository.searchInvoices(null, billingPeriod, null, null);
        long totalInvoices = invoices.size();
        long paidInvoices = 0;
        long unpaidInvoices = 0;
        BigDecimal totalBilled = BigDecimal.ZERO;
        BigDecimal totalCollected = BigDecimal.ZERO;
        BigDecimal totalDebt = BigDecimal.ZERO;

        for (Invoice inv : invoices) {
            BigDecimal amt = inv.getTotalAmount() != null ? inv.getTotalAmount() : BigDecimal.ZERO;
            totalBilled = totalBilled.add(amt);
            if (inv.getStatus() == InvoiceStatus.PAID) {
                paidInvoices++;
                totalCollected = totalCollected.add(amt);
            } else {
                unpaidInvoices++;
                totalDebt = totalDebt.add(amt);
            }
        }

        double collectionRate = totalBilled.compareTo(BigDecimal.ZERO) > 0
                ? totalCollected.multiply(BigDecimal.valueOf(100))
                        .divide(totalBilled, 2, RoundingMode.HALF_UP)
                        .doubleValue()
                : 0.0;

        return DashboardSummaryResponse.builder()
                .totalApartments(totalApartments)
                .occupiedApartments(occupiedApartments)
                .availableApartments(availableApartments)
                .occupancyRate(occupancyRate)
                .activeHouseholds(activeHouseholds)
                .totalResidents(totalResidents)
                .totalVehicles(totalVehicles)
                .pendingComplaints(pendingComplaints)
                .totalInvoices(totalInvoices)
                .paidInvoices(paidInvoices)
                .unpaidInvoices(unpaidInvoices)
                .totalBilledAmount(totalBilled)
                .totalCollectedAmount(totalCollected)
                .totalDebtAmount(totalDebt)
                .collectionRate(collectionRate)
                .build();
    }

    @Transactional(readOnly = true)
    public List<RevenueByPeriodResponse> getRevenueByPeriod() {
        List<Invoice> allInvoices = invoiceRepository.searchInvoices(null, null, null, null);
        Map<String, List<Invoice>> grouped = new TreeMap<>();
        for (Invoice inv : allInvoices) {
            grouped.computeIfAbsent(inv.getBillingPeriod(), k -> new ArrayList<>()).add(inv);
        }

        List<RevenueByPeriodResponse> result = new ArrayList<>();
        for (Map.Entry<String, List<Invoice>> entry : grouped.entrySet()) {
            BigDecimal billed = BigDecimal.ZERO;
            BigDecimal collected = BigDecimal.ZERO;
            BigDecimal debt = BigDecimal.ZERO;
            long paid = 0;
            for (Invoice inv : entry.getValue()) {
                BigDecimal amt = inv.getTotalAmount() != null ? inv.getTotalAmount() : BigDecimal.ZERO;
                billed = billed.add(amt);
                if (inv.getStatus() == InvoiceStatus.PAID) {
                    paid++;
                    collected = collected.add(amt);
                } else {
                    debt = debt.add(amt);
                }
            }
            result.add(RevenueByPeriodResponse.builder()
                    .billingPeriod(entry.getKey())
                    .totalInvoices(entry.getValue().size())
                    .paidInvoices(paid)
                    .billedAmount(billed)
                    .collectedAmount(collected)
                    .debtAmount(debt)
                    .build());
        }
        return result;
    }

    private double round2(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }
}