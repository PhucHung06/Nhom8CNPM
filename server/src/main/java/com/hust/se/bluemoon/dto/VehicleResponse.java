package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VehicleResponse {
    private Integer id;
    private Integer householdId;
    private String apartmentCode;
    private String licensePlate;
    private String vehicleType;
    private String brandModel;
    private String color;
    private String status;
    private LocalDateTime createdAt;
}
