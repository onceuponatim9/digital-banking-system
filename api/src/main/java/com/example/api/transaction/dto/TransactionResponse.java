package com.example.api.transaction.dto;

import com.example.api.transaction.domain.Transaction;
import com.example.api.transaction.domain.TransactionType;

import java.time.LocalDateTime;

public class TransactionResponse {

    private Long id;
    private TransactionType type;
    private Long amount;
    private LocalDateTime createdAt;

    public TransactionResponse(Transaction transaction) {
        this.id = transaction.getId();
        this.type = transaction.getType();
        this.amount = transaction.getAmount();
        this.createdAt = transaction.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public TransactionType getType() {
        return type;
    }

    public Long getAmount() {
        return amount;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
