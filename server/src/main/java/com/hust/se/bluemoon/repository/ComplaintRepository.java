package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.Complaint;
import com.hust.se.bluemoon.entity.ComplaintCategory;
import com.hust.se.bluemoon.entity.ComplaintStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Integer> {

    @Query("SELECT c FROM Complaint c " +
            "JOIN FETCH c.household h " +
            "JOIN FETCH h.apartment a " +
            "JOIN FETCH c.submittedBy sb " +
            "LEFT JOIN FETCH c.resolvedBy rb " +
            "WHERE c.id = :id AND c.isDeleted = false")
    Optional<Complaint> findDetailById(@Param("id") Integer id);

    @Query("SELECT c FROM Complaint c " +
            "JOIN FETCH c.household h " +
            "JOIN FETCH h.apartment a " +
            "JOIN FETCH c.submittedBy sb " +
            "LEFT JOIN FETCH c.resolvedBy rb " +
            "WHERE c.isDeleted = false " +
            "AND (:householdId IS NULL OR h.id = :householdId) " +
            "AND (:status IS NULL OR c.status = :status) " +
            "AND (:category IS NULL OR c.category = :category) " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(c.ticketCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(a.apartmentCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(sb.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY c.createdAt DESC, c.id DESC")
    List<Complaint> searchComplaints(
            @Param("householdId") Integer householdId,
            @Param("status") ComplaintStatus status,
            @Param("category") ComplaintCategory category,
            @Param("keyword") String keyword);

    long countByStatusAndIsDeletedFalse(ComplaintStatus status);

    Optional<Complaint> findByImagePathAndIsDeletedFalse(String imagePath);

    boolean existsByTicketCode(String ticketCode);

    @Query("SELECT c.ticketCode FROM Complaint c WHERE c.ticketCode LIKE CONCAT(:prefix, '%')")
    List<String> findTicketCodesByPrefix(@Param("prefix") String prefix);
}