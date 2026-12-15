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
public class ComplaintResponse {
    private Integer id;
    private String ticketCode;
    private Integer householdId;
    private String apartmentCode;
    private String residentName;
    private String category;
    private String title;
    private String description;
    private String imageUrl;
    private String status;
    private String adminResponse;
    private String resolvedByName;
    private LocalDateTime resolvedAt;
    private LocalDateTime createdAt;
}