package com.hust.se.bluemoon.dto;

import com.hust.se.bluemoon.entity.NotificationScope;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class NotificationRequest {

    @NotBlank(message = "Tiêu đề thông báo không được để trống")
    @Size(max = 200, message = "Tiêu đề thông báo tối đa 200 ký tự")
    private String title;

    @NotBlank(message = "Nội dung thông báo không được để trống")
    @Size(max = 5000, message = "Nội dung thông báo tối đa 5000 ký tự")
    private String content;

    @NotNull(message = "Phạm vi gửi thông báo không được để trống")
    private NotificationScope scope;

    @Size(max = 50, message = "Giá trị đối tượng tối đa 50 ký tự")
    private String targetValue;
}
