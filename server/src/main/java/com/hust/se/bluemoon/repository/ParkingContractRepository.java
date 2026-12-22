package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.ParkingContract;
import com.hust.se.bluemoon.entity.ParkingContractStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParkingContractRepository extends JpaRepository<ParkingContract, Integer> {

    @Query("SELECT pc FROM ParkingContract pc " +
            "JOIN FETCH pc.vehicle v " +
            "JOIN FETCH pc.parkingSlot ps " +
            "JOIN FETCH pc.household h " +
            "JOIN FETCH h.apartment a " +
            "WHERE pc.household.id = :householdId AND pc.isDeleted = false " +
            "ORDER BY pc.status ASC, pc.startDate DESC, pc.id DESC")
    List<ParkingContract> findByHouseholdIdWithDetails(@Param("householdId") Integer householdId);

    @Query("SELECT pc FROM ParkingContract pc " +
            "JOIN FETCH pc.vehicle v " +
            "JOIN FETCH pc.parkingSlot ps " +
            "JOIN FETCH pc.household h " +
            "JOIN FETCH h.apartment a " +
            "WHERE pc.id = :id AND pc.isDeleted = false")
    Optional<ParkingContract> findDetailById(@Param("id") Integer id);

    @Query("SELECT pc FROM ParkingContract pc " +
            "JOIN FETCH pc.vehicle v " +
            "JOIN FETCH pc.parkingSlot ps " +
            "JOIN FETCH pc.household h " +
            "JOIN FETCH h.apartment a " +
            "WHERE pc.isDeleted = false " +
            "AND (:status IS NULL OR pc.status = :status) " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(v.licensePlate) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(ps.slotCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(a.apartmentCode) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY pc.status ASC, pc.startDate DESC, pc.id DESC")
    List<ParkingContract> searchContracts(
            @Param("status") ParkingContractStatus status,
            @Param("keyword") String keyword);

    @Query("SELECT pc FROM ParkingContract pc " +
            "JOIN FETCH pc.vehicle v " +
            "JOIN FETCH pc.parkingSlot ps " +
            "WHERE pc.household.id = :householdId " +
            "AND pc.status = :status " +
            "AND pc.isDeleted = false " +
            "ORDER BY pc.id ASC")
    List<ParkingContract> findByHouseholdIdAndStatusWithDetails(
            @Param("householdId") Integer householdId,
            @Param("status") ParkingContractStatus status);

    boolean existsByVehicleIdAndStatusAndIsDeletedFalse(Integer vehicleId, ParkingContractStatus status);

    boolean existsByParkingSlotIdAndStatusAndIsDeletedFalse(Integer parkingSlotId, ParkingContractStatus status);

    long countByStatusAndIsDeletedFalse(ParkingContractStatus status);
}