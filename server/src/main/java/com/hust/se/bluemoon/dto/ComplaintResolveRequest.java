package com.hust.se.bluemoon.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ComplaintResolveRequest {

    @NotBlank(message = "Nội dung phản hồi xử lý không được để trống")
    @Size(min = 5, max = 2000, message = "Nội dung phản hồi từ 5 đến 2000 ký tự")
    private String adminResponse;
}