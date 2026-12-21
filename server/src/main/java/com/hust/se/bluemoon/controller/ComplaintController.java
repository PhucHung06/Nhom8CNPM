package com.hust.se.bluemoon.controller;

import com.hust.se.bluemoon.dto.ComplaintResolveRequest;
import com.hust.se.bluemoon.dto.ComplaintResponse;
import com.hust.se.bluemoon.entity.ComplaintCategory;
import com.hust.se.bluemoon.entity.ComplaintStatus;
import com.hust.se.bluemoon.service.ComplaintService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/complaints")
@RequiredArgsConstructor
public class ComplaintController {

    private final ComplaintService complaintService;

    @GetMapping
    public ResponseEntity<List<ComplaintResponse>> getAll(
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) ComplaintCategory category,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(complaintService.searchComplaints(null, status, category, keyword));
    }

    @PatchMapping("/{id}/resolve")
    public ResponseEntity<ComplaintResponse> resolve(
            @PathVariable Integer id,
            @Valid @RequestBody ComplaintResolveRequest request) {
        return ResponseEntity.ok(complaintService.resolveComplaint(id, request));
    }

    @GetMapping("/attachments/{filename:.+}")
    public ResponseEntity<Resource> getAttachment(@PathVariable String filename) {
        Resource resource = complaintService.loadAttachment(filename);
        MediaType mediaType = MediaType.IMAGE_JPEG;
        String lower = filename.toLowerCase();
        if (lower.endsWith(".png")) {
            mediaType = MediaType.IMAGE_PNG;
        } else if (lower.endsWith(".webp")) {
            mediaType = MediaType.parseMediaType("image/webp");
        }
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header("Cross-Origin-Resource-Policy", "cross-origin")
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                .body(resource);
    }
}