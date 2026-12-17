package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.Apartment;
import com.hust.se.bluemoon.entity.ApartmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApartmentRepository extends JpaRepository<Apartment, Integer> {

    Optional<Apartment> findByIdAndIsDeletedFalse(Integer id);

    Optional<Apartment> findByApartmentCodeAndIsDeletedFalse(String apartmentCode);

    boolean existsByApartmentCode(String apartmentCode);

    boolean existsByApartmentCodeAndIsDeletedFalse(String apartmentCode);

    boolean existsByApartmentCodeAndIdNotAndIsDeletedFalse(String apartmentCode, Integer id);

    long countByIsDeletedFalse();

    long countByStatusAndIsDeletedFalse(ApartmentStatus status);

    long countByFloorAndIsDeletedFalse(Integer floor);

    long countByFloorAndIdNotAndIsDeletedFalse(Integer floor, Integer id);

    Optional<Apartment> findByApartmentCodeAndIsDeletedFalse(String apartmentCode);

    boolean existsByApartmentCode(String apartmentCode);

    @Query("SELECT COALESCE(SUM(a.area), 0) FROM Apartment a WHERE a.floor = :floor AND a.isDeleted = false")
    Number sumAreaByFloor(@Param("floor") Integer floor);

    @Query("SELECT COALESCE(SUM(a.area), 0) FROM Apartment a WHERE a.floor = :floor AND a.id <> :id AND a.isDeleted = false")
    Number sumAreaByFloorExcludingId(@Param("floor") Integer floor, @Param("id") Integer id);

    @Query("SELECT a FROM Apartment a WHERE a.isDeleted = false " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(a.apartmentCode) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "AND (:status IS NULL OR a.status = :status) " +
            "AND (:floor IS NULL OR a.floor = :floor) " +
            "ORDER BY a.floor ASC, a.apartmentCode ASC")
    List<Apartment> searchApartments(
            @Param("keyword") String keyword,
            @Param("status") ApartmentStatus status,
            @Param("floor") Integer floor);
}