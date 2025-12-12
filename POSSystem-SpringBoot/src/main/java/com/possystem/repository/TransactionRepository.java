package com.possystem.repository;

import com.possystem.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
    
    List<Transaction> findByTransactionType(String transactionType);
    List<Transaction> findByStatus(String status);
    List<Transaction> findByEmployeeEmployeeId(Integer employeeId);
    
    @Query("SELECT t FROM Transaction t WHERE t.customer.customerId = :customerId")
    List<Transaction> findByCustomerId(@Param("customerId") Integer customerId);
    
    @Query("SELECT t FROM Transaction t WHERE t.transactionType = 'RENTAL' AND t.status = 'COMPLETED' " +
           "AND EXISTS (SELECT 1 FROM TransactionLine tl WHERE tl.transaction = t AND tl.dueDate < CURRENT_DATE AND tl.returned = false)")
    List<Transaction> findOverdueRentals();
    
    @Query("SELECT t FROM Transaction t WHERE t.completedAt >= :startDate AND t.completedAt < :endDate " +
           "AND t.status = 'COMPLETED' ORDER BY t.completedAt DESC")
    List<Transaction> findTransactionsBetween(@Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate);
}
