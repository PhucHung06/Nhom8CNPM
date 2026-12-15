package com.hust.se.bluemoon.dto;

import com.hust.se.bluemoon.entity.VehicleType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ParkingSlotRequest {

    @NotBlank(message = "Mã lốt đỗ không được để trống")
    @Size(max = 20, message = "Mã lốt đỗ tối đa 20 ký tự")
    private String slotCode;

    @NotBlank(message = "Khu vực không được để trống")
    @Size(max = 30, message = "Khu vực tối đa 30 ký tự")
    private String zone;

    @NotNull(message = "Loại xe áp dụng không được để trống")
    private VehicleType vehicleType;

    @NotNull(message = "Phí tháng không được để trống")
    @DecimalMin(value = "0.0", message = "Phí tháng không được âm")
    private BigDecimal monthlyFee;
}