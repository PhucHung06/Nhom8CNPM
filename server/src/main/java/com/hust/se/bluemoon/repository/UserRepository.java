package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.ApprovalStatus;
import com.hust.se.bluemoon.entity.Role;
import com.hust.se.bluemoon.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByIdAndIsDeletedFalse(Integer id);

    Optional<User> findByUsernameAndIsDeletedFalse(String username);

    Optional<User> findByEmailAndIsDeletedFalse(String email);

    boolean existsByUsernameAndIsDeletedFalse(String username);

    boolean existsByEmailAndIsDeletedFalse(String email);

    // --- BỔ SUNG CHO LOGIC TÁI SỬ DỤNG USERNAME / EMAIL CHƯA XÁC THỰC ---
    boolean existsByUsernameAndIsDeletedFalseAndEmailVerifiedTrue(String username);

    boolean existsByEmailAndIsDeletedFalseAndEmailVerifiedTrue(String email);

    @Query("SELECT u FROM User u WHERE u.isDeleted = false AND u.emailVerified = false " +
            "AND (u.username = :username OR u.email = :email)")
    List<User> findUnverifiedUsersByUsernameOrEmail(
            @Param("username") String username,
            @Param("email") String email);
    // -------------------------------------------------------------------

    List<User> findByHouseholdIdAndIsDeletedFalse(Integer householdId);

    @Query("SELECT u.household.id, COUNT(u) FROM User u " +
            "WHERE u.isDeleted = false AND u.household IS NOT NULL " +
            "GROUP BY u.household.id")
    List<Object[]> countActiveUsersGroupByHousehold();

    @Query("SELECT u FROM User u " +
            "WHERE u.isDeleted = false AND u.isActive = true " +
            "AND u.role = com.hust.se.bluemoon.entity.Role.RESIDENT " +
            "AND u.approvalStatus = com.hust.se.bluemoon.entity.ApprovalStatus.APPROVED")
    List<User> findActiveResidentsAll();

    @Query("SELECT u FROM User u JOIN u.household h JOIN h.apartment a " +
            "WHERE u.isDeleted = false AND u.isActive = true " +
            "AND u.role = com.hust.se.bluemoon.entity.Role.RESIDENT " +
            "AND u.approvalStatus = com.hust.se.bluemoon.entity.ApprovalStatus.APPROVED " +
            "AND h.isDeleted = false AND h.status = com.hust.se.bluemoon.entity.HouseholdStatus.ACTIVE " +
            "AND a.floor = :floor")
    List<User> findActiveResidentsByFloor(@Param("floor") Integer floor);

    @Query("SELECT u FROM User u JOIN u.household h " +
            "WHERE u.isDeleted = false AND u.isActive = true " +
            "AND u.role = com.hust.se.bluemoon.entity.Role.RESIDENT " +
            "AND u.approvalStatus = com.hust.se.bluemoon.entity.ApprovalStatus.APPROVED " +
            "AND h.isDeleted = false AND h.id = :householdId")
    List<User> findActiveResidentsByHouseholdId(@Param("householdId") Integer householdId);

    @Query("SELECT u FROM User u LEFT JOIN FETCH u.household h LEFT JOIN FETCH h.apartment " +
            "WHERE u.isDeleted = false " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(u.username) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(u.fullName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(COALESCE(u.email, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND (:role IS NULL OR u.role = :role) " +
            "AND (:approvalStatus IS NULL OR u.approvalStatus = :approvalStatus) " +
            "ORDER BY u.createdAt DESC")
    List<User> searchUsers(
            @Param("keyword") String keyword,
            @Param("role") Role role,
            @Param("approvalStatus") ApprovalStatus approvalStatus);
}