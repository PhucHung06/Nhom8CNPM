package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentTransactionResponse {
    private Integer id;
    private Integer invoiceId;
    private String invoiceCode;
    private String billingPeriod;
    private String apartmentCode;
    private String headName;
    private String txnRef;
    private BigDecimal amount;
    private String vnpTransactionNo;
    private String vnpResponseCode;
    private String bankCode;
    private String payDate;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}