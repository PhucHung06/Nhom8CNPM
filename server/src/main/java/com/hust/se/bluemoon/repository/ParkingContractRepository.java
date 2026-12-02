package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.ParkingContract;
import com.hust.se.bluemoon.entity.ParkingContractStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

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

    boolean existsByVehicleIdAndStatusAndIsDeletedFalse(Integer vehicleId, ParkingContractStatus status);
}
