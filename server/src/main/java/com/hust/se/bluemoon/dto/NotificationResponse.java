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
public class NotificationResponse {
    private Integer id;
    private String title;
    private String content;
    private String scope;
    private String targetValue;
    private Integer createdById;
    private String createdByName;
    private Long totalRecipients;
    private Long readCount;
    private Double readRate;
    private LocalDateTime createdAt;
}
