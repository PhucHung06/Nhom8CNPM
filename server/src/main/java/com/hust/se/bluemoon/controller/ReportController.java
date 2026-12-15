package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.entity.InvoiceStatus;
import com.hust.se.bluemoon.service.ReportExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportExportService reportExportService;

    @GetMapping("/invoices/excel")
    public ResponseEntity<byte[]> exportInvoicesExcel(
            @RequestParam(required = false) String billingPeriod,
            @RequestParam(required = false) InvoiceStatus status) {
        byte[] data = reportExportService.exportInvoicesExcel(billingPeriod, status);
        String suffix = (billingPeriod != null && !billingPeriod.isBlank()) ? billingPeriod : "all";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bao-cao-hoa-don-" + suffix + ".xlsx\"")
                .contentType(
                        MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(data);
    }

    @GetMapping("/invoices/pdf")
    public ResponseEntity<byte[]> exportInvoicesPdf(
            @RequestParam(required = false) String billingPeriod,
            @RequestParam(required = false) InvoiceStatus status) {
        byte[] data = reportExportService.exportInvoicesPdf(billingPeriod, status);
        String suffix = (billingPeriod != null && !billingPeriod.isBlank()) ? billingPeriod : "all";
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bao-cao-hoa-don-" + suffix + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }

    @GetMapping("/invoices/{id}/receipt-pdf")
    public ResponseEntity<byte[]> exportInvoiceReceiptPdf(@PathVariable Integer id) {
        byte[] data = reportExportService.exportInvoiceReceiptPdf(id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"bien-lai-hoa-don-" + id + ".pdf\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(data);
    }
}