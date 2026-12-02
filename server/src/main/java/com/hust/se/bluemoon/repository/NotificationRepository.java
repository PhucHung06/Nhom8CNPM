package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.Notification;
import com.hust.se.bluemoon.entity.NotificationScope;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Integer> {

    @Query("SELECT n FROM Notification n " +
            "JOIN FETCH n.createdBy u " +
            "WHERE n.id = :id AND n.isDeleted = false")
    Optional<Notification> findDetailById(@Param("id") Integer id);

    @Query("SELECT n FROM Notification n " +
            "JOIN FETCH n.createdBy u " +
            "WHERE n.isDeleted = false " +
            "AND (:scope IS NULL OR n.scope = :scope) " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(n.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(n.content) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(COALESCE(n.targetValue, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY n.createdAt DESC, n.id DESC")
    List<Notification> searchNotifications(
            @Param("scope") NotificationScope scope,
            @Param("keyword") String keyword);
}
