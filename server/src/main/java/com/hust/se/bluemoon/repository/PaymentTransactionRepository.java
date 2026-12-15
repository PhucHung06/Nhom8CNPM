package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.PaymentTransaction;
import com.hust.se.bluemoon.entity.PaymentTransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentTransactionRepository extends JpaRepository<PaymentTransaction, Integer> {

    @Query("SELECT pt FROM PaymentTransaction pt " +
            "JOIN FETCH pt.invoice i " +
            "JOIN FETCH i.household h " +
            "JOIN FETCH h.apartment a " +
            "WHERE pt.txnRef = :txnRef")
    Optional<PaymentTransaction> findByTxnRefWithInvoice(@Param("txnRef") String txnRef);

    @Query("SELECT pt FROM PaymentTransaction pt " +
            "JOIN FETCH pt.invoice i " +
            "JOIN FETCH i.household h " +
            "JOIN FETCH h.apartment a " +
            "WHERE (:householdId IS NULL OR h.id = :householdId) " +
            "AND (:status IS NULL OR pt.status = :status) " +
            "AND (:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(pt.txnRef) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(i.invoiceCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(a.apartmentCode) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(h.headName) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY pt.createdAt DESC, pt.id DESC")
    List<PaymentTransaction> searchTransactions(
            @Param("householdId") Integer householdId,
            @Param("status") PaymentTransactionStatus status,
            @Param("keyword") String keyword);
}