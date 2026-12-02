package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.NotificationRequest;
import com.hust.se.bluemoon.dto.NotificationResponse;
import com.hust.se.bluemoon.entity.NotificationScope;
import com.hust.se.bluemoon.service.NotificationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> searchNotifications(
            @RequestParam(required = false) NotificationScope scope,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(notificationService.searchNotifications(scope, keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<NotificationResponse> getNotificationById(@PathVariable Integer id) {
        return ResponseEntity.ok(notificationService.getNotificationById(id));
    }

    @PostMapping
    public ResponseEntity<NotificationResponse> createAndSend(@Valid @RequestBody NotificationRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(notificationService.createAndSend(request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteNotification(@PathVariable Integer id) {
        notificationService.softDeleteNotification(id);
        return ResponseEntity.ok(Map.of("message", "Đã xóa mềm thông báo thành công"));
    }
}
