package com.hust.se.bluemoon.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class NotificationReadStatusRequest {
    @NotNull(message = "Trạng thái đã đọc không được để trống")
    private Boolean isRead;
}
