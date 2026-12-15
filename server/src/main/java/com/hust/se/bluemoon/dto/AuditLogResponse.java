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
public class AuditLogResponse {
    private Integer id;
    private Integer userId;
    private String username;
    private String fullName;
    private String actionName;
    private String targetTable;
    private Integer recordId;
    private String details;
    private LocalDateTime createdAt;
}