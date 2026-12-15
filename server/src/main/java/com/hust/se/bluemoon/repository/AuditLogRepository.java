package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Integer> {

    @Query(value = "SELECT al FROM AuditLog al JOIN FETCH al.user u " +
            "WHERE (:targetTable IS NULL OR :targetTable = '' OR al.targetTable = :targetTable) " +
            "AND (:actionName IS NULL OR :actionName = '' OR LOWER(al.actionName) LIKE LOWER(CONCAT('%', :actionName, '%'))) "
            +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(u.username) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(al.details) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY al.createdAt DESC, al.id DESC", countQuery = "SELECT COUNT(al) FROM AuditLog al JOIN al.user u " +
                    "WHERE (:targetTable IS NULL OR :targetTable = '' OR al.targetTable = :targetTable) " +
                    "AND (:actionName IS NULL OR :actionName = '' OR LOWER(al.actionName) LIKE LOWER(CONCAT('%', :actionName, '%'))) "
                    +
                    "AND (:keyword IS NULL OR :keyword = '' OR " +
                    "LOWER(u.username) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                    "LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                    "LOWER(al.details) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<AuditLog> searchLogs(
            @Param("targetTable") String targetTable,
            @Param("actionName") String actionName,
            @Param("keyword") String keyword,
            Pageable pageable);
}