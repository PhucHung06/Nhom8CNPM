package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.ComplaintResolveRequest;
import com.hust.se.bluemoon.dto.ComplaintResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.ComplaintRepository;
import com.hust.se.bluemoon.repository.HouseholdRepository;
import com.hust.se.bluemoon.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ComplaintService {

    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
    private static final Map<String, String> ALLOWED_CONTENT_TYPES = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp");

    private final ComplaintRepository complaintRepository;
    private final HouseholdRepository householdRepository;
    private final UserRepository userRepository;
    private final AuthService authService;

    @Value("${app.upload.complaints-dir:uploads/complaints}")
    private String uploadDir;

    @Transactional(readOnly = true)
    public List<ComplaintResponse> searchComplaints(
            Integer householdId,
            ComplaintStatus status,
            ComplaintCategory category,
            String keyword) {
        return complaintRepository.searchComplaints(householdId, status, category, keyword)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    @LogAudit(action = "CREATE_COMPLAINT", targetTable = "complaints")
    public ComplaintResponse createResidentComplaint(
            Integer userId,
            Integer householdId,
            ComplaintCategory category,
            String title,
            String description,
            MultipartFile image) {
        if (householdId == null) {
            throw BusinessException.forbidden("Tài khoản của bạn chưa được gắn với hộ gia đình nào");
        }
        if (title == null || title.trim().isEmpty() || title.trim().length() > 150) {
            throw BusinessException.badRequest("Tiêu đề khiếu nại không hợp lệ (1-150 ký tự)");
        }
        if (description == null || description.trim().length() < 10) {
            throw BusinessException.badRequest("Nội dung mô tả phải tối thiểu 10 ký tự");
        }

        Household household = householdRepository.findByIdAndIsDeletedFalse(householdId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hộ gia đình"));
        User user = userRepository.findByIdAndIsDeletedFalse(userId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tài khoản"));

        String savedFilename = null;
        byte[] imageBytes = null;
        String imageContentType = null;
        if (image != null && !image.isEmpty()) {
            ValidatedImage validated = validateAndReadImage(image);
            savedFilename = validated.filename();
            imageBytes = validated.bytes();
            imageContentType = validated.contentType();
            saveAttachmentToDiskBestEffort(savedFilename, imageBytes);
        }

        String ticketCode = "CMP-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE)
                + "-" + String.format("%04d", new Random().nextInt(10000));

        Complaint complaint = Complaint.builder()
                .ticketCode(ticketCode)
                .household(household)
                .submittedBy(user)
                .category(category != null ? category : ComplaintCategory.OTHER)
                .title(title.trim())
                .description(description.trim())
                .imagePath(savedFilename)
                .imageData(imageBytes)
                .imageContentType(imageContentType)
                .status(ComplaintStatus.PENDING)
                .isDeleted(false)
                .build();

        return toResponse(complaintRepository.save(complaint));
    }

    @Transactional
    @LogAudit(action = "RESOLVE_COMPLAINT", targetTable = "complaints")
    public ComplaintResponse resolveComplaint(Integer id, ComplaintResolveRequest request) {
        Complaint complaint = complaintRepository.findDetailById(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy phiếu khiếu nại có ID: " + id));
        if (complaint.getStatus() == ComplaintStatus.RESOLVED) {
            throw BusinessException.badRequest("Phiếu khiếu nại này đã được giải quyết trước đó");
        }

        User admin = authService.getCurrentAuthenticatedUser();
        User adminEntity = userRepository.findByIdAndIsDeletedFalse(admin.getId()).orElseThrow();

        complaint.setAdminResponse(request.getAdminResponse().trim());
        complaint.setStatus(ComplaintStatus.RESOLVED);
        complaint.setResolvedBy(adminEntity);
        complaint.setResolvedAt(LocalDateTime.now());

        return toResponse(complaintRepository.save(complaint));
    }

    @Transactional(readOnly = true)
    public Resource loadAttachment(String filename) {
        if (filename == null || filename.contains("..") || filename.contains("/") || filename.contains("\\")) {
            throw BusinessException.badRequest("Tên tệp không hợp lệ");
        }
        Optional<Complaint> byPath = complaintRepository.findByImagePathAndIsDeletedFalse(filename);
        if (byPath.isPresent() && byPath.get().getImageData() != null && byPath.get().getImageData().length > 0) {
            return new ByteArrayResource(byPath.get().getImageData());
        }
        try {
            Path root = Paths.get(uploadDir).toAbsolutePath().normalize();
            Path filePath = root.resolve(filename).normalize();
            if (!filePath.startsWith(root)) {
                throw BusinessException.badRequest("Tên tệp không hợp lệ");
            }
            Resource resource = new UrlResource(filePath.toUri());
            if (!resource.exists() || !resource.isReadable()) {
                throw BusinessException.notFound("Không tìm thấy ảnh đính kèm");
            }
            return resource;
        } catch (BusinessException ex) {
            throw ex;
        } catch (Exception ex) {
            throw BusinessException.notFound("Không thể đọc ảnh đính kèm");
        }
    }

    private ValidatedImage validateAndReadImage(MultipartFile file) {
        if (file.getSize() > MAX_IMAGE_BYTES) {
            throw BusinessException.badRequest("Dung lượng ảnh minh chứng tối đa 5MB");
        }
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.containsKey(contentType.toLowerCase(Locale.ROOT))) {
            throw BusinessException.badRequest("Chỉ chấp nhận ảnh định dạng JPG, PNG hoặc WEBP");
        }
        String normalizedMime = contentType.toLowerCase(Locale.ROOT);
        String ext = ALLOWED_CONTENT_TYPES.get(normalizedMime);
        String filename = UUID.randomUUID() + ext;
        try {
            byte[] bytes = file.getBytes();
            return new ValidatedImage(filename, bytes, normalizedMime);
        } catch (IOException ex) {
            throw BusinessException.badRequest("Không thể đọc ảnh đính kèm: " + ex.getMessage());
        }
    }

    private void saveAttachmentToDiskBestEffort(String filename, byte[] bytes) {
        try {
            Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            Files.write(dir.resolve(filename), bytes);
        } catch (IOException ignored) {
            // Image is already persisted in DB; disk copy is optional.
        }
    }

    private record ValidatedImage(String filename, byte[] bytes, String contentType) {}

    private ComplaintResponse toResponse(Complaint c) {
        String imageUrl = (c.getImagePath() != null && !c.getImagePath().isBlank())
                ? "/api/complaints/attachments/" + c.getImagePath()
                : "";
        return ComplaintResponse.builder()
                .id(c.getId())
                .ticketCode(c.getTicketCode())
                .householdId(c.getHousehold().getId())
                .apartmentCode(c.getHousehold().getApartment().getApartmentCode())
                .residentName(c.getSubmittedBy().getFullName())
                .category(c.getCategory().name())
                .title(c.getTitle())
                .description(c.getDescription())
                .imageUrl(imageUrl)
                .status(c.getStatus().name())
                .adminResponse(c.getAdminResponse())
                .resolvedByName(c.getResolvedBy() != null ? c.getResolvedBy().getFullName() : null)
                .resolvedAt(c.getResolvedAt())
                .createdAt(c.getCreatedAt())
                .build();
    }
}