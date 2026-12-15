package com.hust.se.bluemoon.dto;

import com.hust.se.bluemoon.entity.VehicleType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AdminVehicleRequest {

    @NotNull(message = "Vui lòng chọn hộ gia đình")
    private Integer householdId;

    @NotBlank(message = "Biển số xe không được để trống")
    @Size(max = 20, message = "Biển số xe tối đa 20 ký tự")
    private String licensePlate;

    @NotNull(message = "Loại phương tiện không được để trống")
    private VehicleType vehicleType;

    @Size(max = 100, message = "Hãng/dòng xe tối đa 100 ký tự")
    private String brandModel;

    @Size(max = 40, message = "Màu sắc tối đa 40 ký tự")
    private String color;
}