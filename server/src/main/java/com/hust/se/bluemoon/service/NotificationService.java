package com.hust.se.bluemoon.service;

import com.hust.se.bluemoon.aspect.LogAudit;
import com.hust.se.bluemoon.dto.NotificationRequest;
import com.hust.se.bluemoon.dto.NotificationResponse;
import com.hust.se.bluemoon.dto.ResidentNotificationResponse;
import com.hust.se.bluemoon.entity.*;
import com.hust.se.bluemoon.exception.BusinessException;
import com.hust.se.bluemoon.repository.HouseholdRepository;
import com.hust.se.bluemoon.repository.NotificationRecipientRepository;
import com.hust.se.bluemoon.repository.NotificationRepository;
import com.hust.se.bluemoon.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final NotificationRecipientRepository recipientRepository;
    private final UserRepository userRepository;
    private final HouseholdRepository householdRepository;
    private final AuthService authService;

    @Transactional(readOnly = true)
    public List<NotificationResponse> searchNotifications(NotificationScope scope, String keyword) {
        return notificationRepository.searchNotifications(scope, keyword)
                .stream()
                .map(this::toAdminResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public NotificationResponse getNotificationById(Integer id) {
        Notification notification = notificationRepository.findDetailById(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy thông báo có ID: " + id));
        return toAdminResponse(notification);
    }

    @Transactional
    @LogAudit(action = "CREATE_NOTIFICATION", targetTable = "notifications")
    public NotificationResponse createAndSend(NotificationRequest request) {
        User current = authService.getCurrentAuthenticatedUser();
        User creator = userRepository.findByIdAndIsDeletedFalse(current.getId())
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy tài khoản người gửi"));

        NotificationScope scope = request.getScope();
        String rawTarget = request.getTargetValue() != null ? request.getTargetValue().trim() : null;
        String storedTargetValue = null;
        List<User> recipients;

        switch (scope) {
            case ALL -> recipients = userRepository.findActiveResidentsAll();
            case FLOOR -> {
                if (rawTarget == null || rawTarget.isEmpty()) {
                    throw BusinessException.badRequest("Vui lòng nhập số tầng khi gửi thông báo theo tầng (FLOOR)");
                }
                int floor;
                try {
                    floor = Integer.parseInt(rawTarget);
                    if (floor <= 0) {
                        throw new NumberFormatException();
                    }
                } catch (NumberFormatException ex) {
                    throw BusinessException.badRequest("Số tầng phải là số nguyên dương");
                }
                storedTargetValue = String.valueOf(floor);
                recipients = userRepository.findActiveResidentsByFloor(floor);
            }
            case HOUSEHOLD -> {
                if (rawTarget == null || rawTarget.isEmpty()) {
                    throw BusinessException.badRequest("Vui lòng chọn hộ gia đình khi gửi thông báo theo hộ (HOUSEHOLD)");
                }
                Integer householdId;
                try {
                    householdId = Integer.parseInt(rawTarget);
                } catch (NumberFormatException ex) {
                    throw BusinessException.badRequest("Mã hộ gia đình không hợp lệ");
                }
                Household household = householdRepository.findByIdAndIsDeletedFalse(householdId)
                        .orElseThrow(() -> BusinessException.notFound("Không tìm thấy hộ gia đình có ID: " + householdId));
                storedTargetValue = household.getApartment() != null
                        ? household.getApartment().getApartmentCode() + " - " + household.getHeadName()
                        : "Hộ #" + household.getId();
                recipients = userRepository.findActiveResidentsByHouseholdId(household.getId());
            }
            default -> throw BusinessException.badRequest("Phạm vi gửi thông báo không hợp lệ");
        }

        Notification notification = Notification.builder()
                .title(request.getTitle().trim())
                .content(request.getContent().trim())
                .scope(scope)
                .targetValue(storedTargetValue)
                .createdBy(creator)
                .isDeleted(false)
                .build();

        Notification saved = notificationRepository.save(notification);

        if (!recipients.isEmpty()) {
            List<NotificationRecipient> recipientEntities = recipients.stream()
                    .map(user -> NotificationRecipient.builder()
                            .notification(saved)
                            .user(user)
                            .isRead(false)
                            .build())
                    .toList();
            recipientRepository.saveAll(recipientEntities);
        }

        return toAdminResponse(saved);
    }

    @Transactional
    @LogAudit(action = "SOFT_DELETE_NOTIFICATION", targetTable = "notifications")
    public void softDeleteNotification(Integer id) {
        Notification notification = notificationRepository.findDetailById(id)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy thông báo có ID: " + id));
        notification.setIsDeleted(true);
        notificationRepository.save(notification);
    }

    @Transactional(readOnly = true)
    public List<ResidentNotificationResponse> getResidentNotifications(Integer userId) {
        return recipientRepository.findByUserIdWithNotification(userId)
                .stream()
                .map(this::toResidentResponse)
                .toList();
    }

    @Transactional
    public ResidentNotificationResponse updateReadStatus(Integer userId, Integer notificationId, boolean isRead) {
        NotificationRecipient recipient = recipientRepository
                .findByNotificationIdAndUserId(notificationId, userId)
                .orElseThrow(() -> BusinessException.notFound("Không tìm thấy thông báo gửi cho tài khoản của bạn"));

        recipient.setIsRead(isRead);
        recipient.setReadAt(isRead ? LocalDateTime.now() : null);
        return toResidentResponse(recipientRepository.save(recipient));
    }

    private NotificationResponse toAdminResponse(Notification n) {
        long total = recipientRepository.countByNotificationId(n.getId());
        long read = recipientRepository.countByNotificationIdAndIsReadTrue(n.getId());
        double rate = total > 0 ? Math.round((read * 1000.0) / total) / 10.0 : 0.0;

        return NotificationResponse.builder()
                .id(n.getId())
                .title(n.getTitle())
                .content(n.getContent())
                .scope(n.getScope().name())
                .targetValue(n.getTargetValue())
                .createdById(n.getCreatedBy() != null ? n.getCreatedBy().getId() : null)
                .createdByName(n.getCreatedBy() != null ? n.getCreatedBy().getFullName() : null)
                .totalRecipients(total)
                .readCount(read)
                .readRate(rate)
                .createdAt(n.getCreatedAt())
                .build();
    }

    private ResidentNotificationResponse toResidentResponse(NotificationRecipient nr) {
        Notification n = nr.getNotification();
        return ResidentNotificationResponse.builder()
                .id(n.getId())
                .title(n.getTitle())
                .content(n.getContent())
                .scope(n.getScope().name())
                .targetValue(n.getTargetValue())
                .createdByName(n.getCreatedBy() != null ? n.getCreatedBy().getFullName() : null)
                .isRead(nr.getIsRead())
                .readAt(nr.getReadAt())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
