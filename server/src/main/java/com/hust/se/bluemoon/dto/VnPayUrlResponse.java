package com.hust.se.bluemoon.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VnPayUrlResponse {
    private String paymentUrl;
    private String txnRef;
    private String invoiceCode;
    private BigDecimal amount;
}