package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.SystemConfigResponse;
import com.hust.se.bluemoon.dto.SystemConfigUpdateRequest;
import com.hust.se.bluemoon.service.SystemConfigService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/settings")
@RequiredArgsConstructor
public class SystemConfigController {

    private final SystemConfigService systemConfigService;

    @GetMapping
    public ResponseEntity<List<SystemConfigResponse>> getAll() {
        return ResponseEntity.ok(systemConfigService.getAllConfigs());
    }

    @PutMapping("/{key}")
    public ResponseEntity<SystemConfigResponse> update(
            @PathVariable String key,
            @Valid @RequestBody SystemConfigUpdateRequest request) {
        return ResponseEntity.ok(systemConfigService.updateConfig(key, request));
    }
}