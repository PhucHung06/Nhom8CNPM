package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.AuditLogResponse;
import com.hust.se.bluemoon.entity.AuditLog;
import com.hust.se.bluemoon.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/audit-logs")
@RequiredArgsConstructor
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> getAuditLogs(
            @RequestParam(required = false) String targetTable,
            @RequestParam(required = false) String actionName,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);

        Page<AuditLog> logPage = auditLogRepository.searchLogs(
                targetTable, actionName, keyword, PageRequest.of(safePage, safeSize));

        List<AuditLogResponse> content = logPage.getContent().stream()
                .map(al -> AuditLogResponse.builder()
                        .id(al.getId())
                        .userId(al.getUser().getId())
                        .username(al.getUser().getUsername())
                        .fullName(al.getUser().getFullName())
                        .actionName(al.getActionName())
                        .targetTable(al.getTargetTable())
                        .recordId(al.getRecordId())
                        .details(al.getDetails())
                        .createdAt(al.getCreatedAt())
                        .build())
                .toList();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("content", content);
        result.put("page", logPage.getNumber());
        result.put("size", logPage.getSize());
        result.put("totalElements", logPage.getTotalElements());
        result.put("totalPages", logPage.getTotalPages());
        return ResponseEntity.ok(result);
    }
}