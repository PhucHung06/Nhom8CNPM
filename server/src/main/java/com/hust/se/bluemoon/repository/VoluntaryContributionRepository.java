package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.VoluntaryContribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VoluntaryContributionRepository extends JpaRepository<VoluntaryContribution, Integer> {

    @Query("SELECT vc FROM VoluntaryContribution vc " +
            "JOIN FETCH vc.feeItem fi " +
            "JOIN FETCH vc.household h " +
            "JOIN FETCH h.apartment a " +
            "LEFT JOIN FETCH vc.collectedBy u " +
            "WHERE vc.isDeleted = false " +
            "AND (:feeItemId IS NULL OR fi.id = :feeItemId) " +
            "AND (:householdId IS NULL OR h.id = :householdId) " +
            "AND (:campaignPeriod IS NULL OR :campaignPeriod = '' OR vc.campaignPeriod = :campaignPeriod) " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(a.apartmentCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(h.headName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(fi.feeName) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY vc.contributionDate DESC, vc.id DESC")
    List<VoluntaryContribution> searchContributions(
            @Param("feeItemId") Integer feeItemId,
            @Param("householdId") Integer householdId,
            @Param("campaignPeriod") String campaignPeriod,
            @Param("keyword") String keyword);

    @Query("SELECT vc FROM VoluntaryContribution vc " +
            "JOIN FETCH vc.feeItem fi " +
            "JOIN FETCH vc.household h " +
            "WHERE vc.isDeleted = false " +
            "AND (:campaignPeriod IS NULL OR :campaignPeriod = '' OR vc.campaignPeriod = :campaignPeriod)")
    List<VoluntaryContribution> findActiveForSummary(@Param("campaignPeriod") String campaignPeriod);

    Optional<VoluntaryContribution> findByIdAndIsDeletedFalse(Integer id);
}
