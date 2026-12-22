package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.PaymentTransactionResponse;
import com.hust.se.bluemoon.entity.PaymentTransactionStatus;
import com.hust.se.bluemoon.service.VnPayService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final VnPayService vnPayService;

    @GetMapping("/vnpay/ipn")
    public ResponseEntity<?> handleVnPayIpn(@RequestParam Map<String, String> allParams) {
        return ResponseEntity.ok(vnPayService.processIpn(allParams));
    }

    @GetMapping("/vnpay/return")
    public ResponseEntity<?> handleVnPayReturn(@RequestParam Map<String, String> allParams) {
        return ResponseEntity.ok(vnPayService.processReturn(allParams));
    }

    @PostMapping("/vnpay/mock-confirm")
    public ResponseEntity<?> confirmMockVnPay(@RequestBody Map<String, Object> body) {
        String txnRef = body.get("txnRef") != null ? String.valueOf(body.get("txnRef")) : null;
        boolean success = Boolean.TRUE.equals(body.get("success"));
        String bankCode = body.get("bankCode") != null ? String.valueOf(body.get("bankCode")) : "NCB";
        return ResponseEntity.ok(vnPayService.confirmMockPayment(txnRef, success, bankCode));
    }

    @GetMapping("/transactions")
    public ResponseEntity<List<PaymentTransactionResponse>> getAllTransactions(
            @RequestParam(required = false) PaymentTransactionStatus status,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(vnPayService.searchTransactions(null, status, keyword));
    }
}