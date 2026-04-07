package com.example.api.transaction.repository;

import com.example.api.account.domain.BankAccount;
import com.example.api.transaction.domain.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    
    List<Transaction> findByAccountOrderByCreatedAtDesc(BankAccount account);

    Page<Transaction> findByAccount(BankAccount account, Pageable pageable);
}
