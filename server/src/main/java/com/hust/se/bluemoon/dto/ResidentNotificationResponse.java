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
public class ResidentNotificationResponse {
    private Integer id;
    private String title;
    private String content;
    private String scope;
    private String targetValue;
    private String createdByName;
    private Boolean isRead;
    private LocalDateTime readAt;
    private LocalDateTime createdAt;
}
