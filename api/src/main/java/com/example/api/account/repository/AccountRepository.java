package com.example.api.account.repository;

import com.example.api.account.domain.BankAccount;
import com.example.api.user.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<BankAccount, Long> {

    // 계좌번호로 조회(소유자 무관)
    BankAccount findByAccountNumber(String accountNumber);

    boolean existsByAccountNumber(String accountNumber);

    // 특정 사용자 소유 계좌 목록
    List<BankAccount> findByOwner(User owner);

    // 특정 사용자 소유 + 계좌번호로 조회
    Optional<BankAccount> findByAccountNumberAndOwner(String accountNumber, User owner);
    
    // 내 계좌 잠금 조회
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from BankAccount a where a.accountNumber = :accountNumber and a.owner = :owner")
    Optional<BankAccount> findByAccountNumberAndOwnerForUpdate(
            @Param("accountNumber") String accountNumber,
            @Param("owner") User owner
    );

    // 계좌번호 기준 잠금 조회
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from BankAccount a where a.accountNumber = :accountNumber")
    Optional<BankAccount> findByAccountNumberForUpdate(
            @Param("accountNumber") String accountNumber
    );
}
