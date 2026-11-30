package com.hust.se.bluemoon.repository;

import com.hust.se.bluemoon.entity.InvoiceItem;
import com.hust.se.bluemoon.entity.InvoiceItemType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InvoiceItemRepository extends JpaRepository<InvoiceItem, Integer> {
    List<InvoiceItem> findByInvoiceIdOrderByIdAsc(Integer invoiceId);

    @Query("SELECT COUNT(ii) > 0 FROM InvoiceItem ii " +
            "WHERE LOWER(ii.itemName) = LOWER(:itemName) " +
            "AND ii.itemType = :itemType " +
            "AND ii.invoice.isDeleted = false")
    boolean existsActiveInvoiceItemByNameAndType(
            @Param("itemName") String itemName,
            @Param("itemType") InvoiceItemType itemType);
}
