package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ParkingSlotResponse {
    private Integer id;
    private String slotCode;
    private String zone;
    private String vehicleType;
    private String status;
    private BigDecimal monthlyFee;
    private LocalDateTime createdAt;
}