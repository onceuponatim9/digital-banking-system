package com.example.api.account.service;

import com.example.api.account.domain.BankAccount;
import com.example.api.account.repository.AccountRepository;
import com.example.api.transaction.domain.Transaction;
import com.example.api.transaction.domain.TransactionType;
import com.example.api.transaction.dto.TransactionResponse;
import com.example.api.transaction.repository.TransactionRepository;
import com.example.api.user.domain.User;
import com.example.api.user.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.UUID;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class AccountService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public AccountService(AccountRepository accountRepository,
                          TransactionRepository transactionRepository,
                          UserRepository userRepository) {
        this.accountRepository = accountRepository;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }

    // 계좌 생성
    public BankAccount createAccount(User owner) {
        if (owner == null || owner.getId() == null) {
            throw new IllegalStateException("로그인 사용자 정보가 올바르지 않습니다.");
        }

        User managedOwner = userRepository.findById(owner.getId())
                .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다. id=" + owner.getId()));

        String accountNumber;
        do {
            accountNumber = generateAccountNumber();
        } while (accountRepository.existsByAccountNumber(accountNumber));

        BankAccount account = new BankAccount(accountNumber, 0L, managedOwner);
        return accountRepository.save(account);
    }

    // 내 계좌 목록 조회
    @Transactional(readOnly = true)
    public List<BankAccount> getAccounts(User owner) {
        return accountRepository.findByOwner(owner);
    }

    // 단건 계좌 조회
    @Transactional(readOnly = true)
    public BankAccount getAccount(User owner, String accountNumber) {
        return accountRepository
                .findByAccountNumberAndOwner(accountNumber, owner)
                .orElseThrow(() -> new IllegalArgumentException("계좌를 찾을 수 없습니다: " + accountNumber));
    }

    // 입금
    public void deposit(User owner, String accountNumber, Long amount) {
        validatePositiveAmount(amount, "입금");

        BankAccount account = accountRepository
                .findByAccountNumberAndOwnerForUpdate(accountNumber, owner)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌는 현재 사용자 소유가 아닙니다: " + accountNumber));

        account.deposit(amount);

        Transaction tx = new Transaction(account, TransactionType.DEPOSIT, amount);
        transactionRepository.save(tx);
    }

    // 출금
    public void withdraw(User owner, String accountNumber, Long amount) {
        validatePositiveAmount(amount, "출금");

        BankAccount account = accountRepository
                .findByAccountNumberAndOwnerForUpdate(accountNumber, owner)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌는 현재 사용자 소유가 아닙니다: " + accountNumber));

        account.withdraw(amount);

        Transaction tx = new Transaction(account, TransactionType.WITHDRAW, amount);
        transactionRepository.save(tx);
    }

    // 잔액 조회
    @Transactional(readOnly = true)
    public Long getBalance(User owner, String accountNumber) {
        BankAccount account = accountRepository
                .findByAccountNumberAndOwner(accountNumber, owner)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌는 현재 사용자 소유가 아닙니다: " + accountNumber));
        return account.getBalance();
    }

    // 거래내역 조회
    @Transactional(readOnly = true)
    public List<TransactionResponse> getTransactions(User owner, String accountNumber) {
        BankAccount account = accountRepository
                .findByAccountNumberAndOwner(accountNumber, owner)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌는 현재 사용자 소유가 아닙니다: " + accountNumber));

        return transactionRepository.findByAccountOrderByCreatedAtDesc(account)
                .stream()
                .map(TransactionResponse::new)
                .collect(Collectors.toList());
    }

    // 계좌 이체
    public void transfer(User owner, String fromAccountNumber, String toAccountNumber, Long amount) {
        if (fromAccountNumber == null || toAccountNumber == null) {
            throw new IllegalArgumentException("계좌번호가 올바르지 않습니다.");
        }
        if (fromAccountNumber.equals(toAccountNumber)) {
            throw new IllegalArgumentException("같은 계좌로는 이체할 수 없습니다.");
        }
        validatePositiveAmount(amount, "이체");

        // 데드락 방지: 항상 같은 순서로 락 획득
        String first = fromAccountNumber.compareTo(toAccountNumber) < 0 ? fromAccountNumber : toAccountNumber;
        String second = fromAccountNumber.compareTo(toAccountNumber) < 0 ? toAccountNumber : fromAccountNumber;

        BankAccount firstAcc = accountRepository.findByAccountNumberForUpdate(first)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 계좌번호입니다: " + first));

        BankAccount secondAcc = accountRepository.findByAccountNumberForUpdate(second)
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 계좌번호입니다: " + second));

        BankAccount from = fromAccountNumber.equals(first) ? firstAcc : secondAcc;
        BankAccount to = toAccountNumber.equals(first) ? firstAcc : secondAcc;

        if (from.getOwner() == null || owner == null || owner.getId() == null ||
                from.getOwner().getId() == null || !from.getOwner().getId().equals(owner.getId())) {
            throw new IllegalArgumentException("출금 계좌는 현재 사용자 소유여야 합니다: " + fromAccountNumber);
        }

        from.withdraw(amount);
        to.deposit(amount);

        // ✅ 이체 내역은 이제 TRANSFER_OUT / TRANSFER_IN 으로 저장
        transactionRepository.save(new Transaction(from, TransactionType.TRANSFER_OUT, amount));
        transactionRepository.save(new Transaction(to, TransactionType.TRANSFER_IN, amount));
    }

    private void validatePositiveAmount(Long amount, String action) {
        if (amount == null || amount <= 0) {
            throw new IllegalArgumentException(action + " 금액은 0보다 커야 합니다.");
        }
    }

    private String generateAccountNumber() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 10);
    }

    // 페이징 처리
    @Transactional(readOnly = true)
    public Page<TransactionResponse> getTransactionsPaged(User owner, String accountNumber, int page, int size) {
        BankAccount account = accountRepository
                .findByAccountNumberAndOwner(accountNumber, owner)
                .orElseThrow(() ->
                        new IllegalArgumentException("해당 계좌는 현재 사용자 소유가 아닙니다: " + accountNumber));

        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));

        return transactionRepository.findByAccount(account, pageable)
                .map(TransactionResponse::new);
    }
}