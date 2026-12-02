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
public class ParkingContractResponse {
    private Integer id;
    private Integer vehicleId;
    private String licensePlate;
    private String vehicleType;
    private Integer parkingSlotId;
    private String slotCode;
    private String zone;
    private Integer householdId;
    private String apartmentCode;
    private LocalDate startDate;
    private LocalDate endDate;
    private BigDecimal monthlyFee;
    private String status;
    private LocalDateTime createdAt;
}
