package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.NotificationRecipient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRecipientRepository extends JpaRepository<NotificationRecipient, Integer> {

    long countByNotificationId(Integer notificationId);

    long countByNotificationIdAndIsReadTrue(Integer notificationId);

    @Query("SELECT nr FROM NotificationRecipient nr " +
            "JOIN FETCH nr.notification n " +
            "JOIN FETCH n.createdBy u " +
            "WHERE nr.user.id = :userId AND n.isDeleted = false " +
            "ORDER BY n.createdAt DESC, nr.id DESC")
    List<NotificationRecipient> findByUserIdWithNotification(@Param("userId") Integer userId);

    @Query("SELECT nr FROM NotificationRecipient nr " +
            "JOIN FETCH nr.notification n " +
            "JOIN FETCH n.createdBy u " +
            "WHERE nr.notification.id = :notificationId AND nr.user.id = :userId AND n.isDeleted = false")
    Optional<NotificationRecipient> findByNotificationIdAndUserId(
            @Param("notificationId") Integer notificationId,
            @Param("userId") Integer userId);
}
