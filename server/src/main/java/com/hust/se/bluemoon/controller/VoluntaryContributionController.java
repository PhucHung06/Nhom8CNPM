package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.ContributionSummaryResponse;
import com.hust.se.bluemoon.dto.VoluntaryContributionRequest;
import com.hust.se.bluemoon.dto.VoluntaryContributionResponse;
import com.hust.se.bluemoon.service.VoluntaryContributionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contributions")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class VoluntaryContributionController {

    private final VoluntaryContributionService contributionService;

    @GetMapping
    public ResponseEntity<List<VoluntaryContributionResponse>> search(
            @RequestParam(required = false) Integer feeItemId,
            @RequestParam(required = false) Integer householdId,
            @RequestParam(required = false) String campaignPeriod,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(contributionService.search(feeItemId, householdId, campaignPeriod, keyword));
    }

    @GetMapping("/summary")
    public ResponseEntity<ContributionSummaryResponse> getSummary(
            @RequestParam(required = false) String campaignPeriod) {
        return ResponseEntity.ok(contributionService.getSummary(campaignPeriod));
    }

    @PostMapping
    public ResponseEntity<VoluntaryContributionResponse> create(
            @Valid @RequestBody VoluntaryContributionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contributionService.create(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Integer id) {
        contributionService.softDelete(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa bản ghi đóng góp"));
    }
}
