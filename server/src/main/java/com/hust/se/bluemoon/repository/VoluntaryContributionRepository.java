package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.VoluntaryContribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface VoluntaryContributionRepository extends JpaRepository<VoluntaryContribution, Integer> {

    boolean existsByFeeItemIdAndIsDeletedFalse(Integer feeItemId);

    long countByFeeItemIdAndIsDeletedFalse(Integer feeItemId);

    @Query("SELECT COALESCE(SUM(vc.amount), 0) FROM VoluntaryContribution vc " +
            "WHERE vc.feeItem.id = :feeItemId AND vc.isDeleted = false")
    BigDecimal sumAmountByFeeItemIdAndIsDeletedFalse(@Param("feeItemId") Integer feeItemId);

    Optional<VoluntaryContribution> findByFeeItemIdAndHouseholdId(Integer feeItemId, Integer householdId);

    Optional<VoluntaryContribution> findByIdAndIsDeletedFalse(Integer id);

    @Query("SELECT vc FROM VoluntaryContribution vc " +
            "JOIN FETCH vc.feeItem f " +
            "JOIN FETCH vc.household h " +
            "JOIN FETCH h.apartment a " +
            "LEFT JOIN FETCH vc.collectedBy u " +
            "WHERE vc.feeItem.id = :feeItemId AND vc.isDeleted = false " +
            "ORDER BY vc.contributionDate DESC, vc.id DESC")
    List<VoluntaryContribution> findByFeeItemIdWithDetails(@Param("feeItemId") Integer feeItemId);

    @Query("SELECT vc FROM VoluntaryContribution vc " +
            "JOIN FETCH vc.feeItem f " +
            "JOIN FETCH vc.household h " +
            "JOIN FETCH h.apartment a " +
            "LEFT JOIN FETCH vc.collectedBy u " +
            "WHERE vc.household.id = :householdId AND vc.isDeleted = false AND f.isDeleted = false " +
            "ORDER BY vc.contributionDate DESC, vc.id DESC")
    List<VoluntaryContribution> findByHouseholdIdWithDetails(@Param("householdId") Integer householdId);
}
