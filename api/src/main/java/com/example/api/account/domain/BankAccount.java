package com.example.api.account.domain;

import com.example.api.user.domain.User;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "bank_account")
public class BankAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 계좌번호
    @Column(nullable = false, unique = true, length = 30)
    private String accountNumber;

    // 잔액 (원 단위, 음수 허용 안 함)
    @Column(nullable = false)
    private Long balance;

    // 계좌 소유자 (User와 N:1 관계)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User owner;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected BankAccount() {
    }

    public BankAccount(String accountNumber, Long initialBalance, User owner) {
        this.accountNumber = accountNumber;
        this.balance = initialBalance;
        this.owner = owner;
        this.createdAt = LocalDateTime.now();
    }
    
    public void deposit(Long amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("입금 금액은 0보다 커야 합니다.");
        }
        this.balance += amount;
    }

    public void withdraw(Long amount) {
        if (amount <= 0) {
            throw new IllegalArgumentException("출금 금액은 0보다 커야 합니다.");
        }
        if (this.balance < amount) {
            throw new IllegalArgumentException("잔액이 부족합니다.");
        }
        this.balance -= amount;
    }

    // getter
    public Long getId() {
        return id;
    }

    public String getAccountNumber() {
        return accountNumber;
    }

    public Long getBalance() {
        return balance;
    }

    public User getOwner() {
        return owner;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
