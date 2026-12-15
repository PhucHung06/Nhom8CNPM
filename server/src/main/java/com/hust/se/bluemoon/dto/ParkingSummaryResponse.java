package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ParkingSummaryResponse {
    private long totalSlots;
    private long occupiedSlots;
    private long emptySlots;
    private long activeVehicles;
    private long activeContracts;
}