package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.Vehicle;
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

    Optional<Vehicle> findByLicensePlateIgnoreCase(String licensePlate);

    boolean existsByLicensePlateIgnoreCaseAndIdNotAndIsDeletedFalse(String licensePlate, Integer id);
}
