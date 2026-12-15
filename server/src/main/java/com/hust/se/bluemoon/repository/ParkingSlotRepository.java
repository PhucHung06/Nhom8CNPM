package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.ParkingSlot;
import com.hust.se.bluemoon.entity.ParkingSlotStatus;
import com.hust.se.bluemoon.entity.VehicleType;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ParkingSlotRepository extends JpaRepository<ParkingSlot, Integer> {

    Optional<ParkingSlot> findByIdAndIsDeletedFalse(Integer id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT ps FROM ParkingSlot ps WHERE ps.id = :id AND ps.isDeleted = false")
    Optional<ParkingSlot> findByIdForUpdate(@Param("id") Integer id);

    Optional<ParkingSlot> findBySlotCodeIgnoreCase(String slotCode);

    boolean existsBySlotCodeIgnoreCaseAndIdNotAndIsDeletedFalse(String slotCode, Integer id);

    @Query("SELECT ps FROM ParkingSlot ps WHERE ps.isDeleted = false " +
            "AND (:status IS NULL OR ps.status = :status) " +
            "AND (:vehicleType IS NULL OR ps.vehicleType = :vehicleType) " +
            "AND (:zone IS NULL OR :zone = '' OR LOWER(ps.zone) LIKE LOWER(CONCAT('%', :zone, '%'))) " +
            "ORDER BY ps.zone ASC, ps.slotCode ASC")
    List<ParkingSlot> searchSlots(
            @Param("status") ParkingSlotStatus status,
            @Param("vehicleType") VehicleType vehicleType,
            @Param("zone") String zone);

    long countByIsDeletedFalse();

    long countByStatusAndIsDeletedFalse(ParkingSlotStatus status);
}