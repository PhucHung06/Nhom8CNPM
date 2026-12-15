package com.hust.se.bluemoon.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SystemConfigUpdateRequest {

    @NotBlank(message = "Giá trị cấu hình không được để trống")
    @Size(max = 500, message = "Giá trị cấu hình tối đa 500 ký tự")
    private String configValue;

    @Size(max = 255, message = "Mô tả tối đa 255 ký tự")
    private String description;
}