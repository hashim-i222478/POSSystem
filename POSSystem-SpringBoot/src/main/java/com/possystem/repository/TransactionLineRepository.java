package com.possystem.repository;

import com.possystem.entity.TransactionLine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TransactionLineRepository extends JpaRepository<TransactionLine, Integer> {
    
    @Query("SELECT tl FROM TransactionLine tl WHERE tl.transaction.transactionId = :transactionId")
    List<TransactionLine> findByTransactionId(@Param("transactionId") Integer transactionId);
}
