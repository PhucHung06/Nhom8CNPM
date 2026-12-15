package com.hust.se.bluemoon.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ParkingContractRequest {

    @NotNull(message = "Vui lòng chọn phương tiện")
    private Integer vehicleId;

    @NotNull(message = "Vui lòng chọn lốt đỗ xe")
    private Integer parkingSlotId;

    private LocalDate startDate;

    @DecimalMin(value = "0.0", message = "Phí tháng không được âm")
    private BigDecimal monthlyFee;
}