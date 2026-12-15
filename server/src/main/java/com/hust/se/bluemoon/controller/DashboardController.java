package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.DashboardSummaryResponse;
import com.hust.se.bluemoon.dto.RevenueByPeriodResponse;
import com.hust.se.bluemoon.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryResponse> getSummary(
            @RequestParam(required = false) String billingPeriod) {
        return ResponseEntity.ok(dashboardService.getSummary(billingPeriod));
    }

    @GetMapping("/revenue-by-period")
    public ResponseEntity<List<RevenueByPeriodResponse>> getRevenueByPeriod() {
        return ResponseEntity.ok(dashboardService.getRevenueByPeriod());
    }
}