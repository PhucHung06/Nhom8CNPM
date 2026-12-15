package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.Vehicle;
import com.hust.se.bluemoon.entity.VehicleType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Integer> {

        @Query("SELECT v FROM Vehicle v " +
                        "JOIN FETCH v.household h " +
                        "JOIN FETCH h.apartment a " +
                        "WHERE v.household.id = :householdId AND v.isDeleted = false " +
                        "ORDER BY v.createdAt DESC, v.id DESC")
        List<Vehicle> findByHouseholdIdWithDetails(@Param("householdId") Integer householdId);

        @Query("SELECT v FROM Vehicle v " +
                        "JOIN FETCH v.household h " +
                        "JOIN FETCH h.apartment a " +
                        "WHERE v.id = :id AND v.isDeleted = false")
        Optional<Vehicle> findDetailById(@Param("id") Integer id);

        @Query("SELECT v FROM Vehicle v " +
                        "JOIN FETCH v.household h " +
                        "JOIN FETCH h.apartment a " +
                        "WHERE v.isDeleted = false " +
                        "AND (:householdId IS NULL OR h.id = :householdId) " +
                        "AND (:vehicleType IS NULL OR v.vehicleType = :vehicleType) " +
                        "AND (:keyword IS NULL OR :keyword = '' OR " +
                        "LOWER(v.licensePlate) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(a.apartmentCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
                        "LOWER(h.headName) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
                        "ORDER BY v.createdAt DESC, v.id DESC")
        List<Vehicle> searchVehicles(
                        @Param("householdId") Integer householdId,
                        @Param("vehicleType") VehicleType vehicleType,
                        @Param("keyword") String keyword);

        long countByIsDeletedFalse();

        Optional<Vehicle> findByLicensePlateIgnoreCase(String licensePlate);

        boolean existsByLicensePlateIgnoreCaseAndIdNotAndIsDeletedFalse(String licensePlate, Integer id);
}