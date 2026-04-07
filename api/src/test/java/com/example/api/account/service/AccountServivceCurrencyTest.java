package com.example.api.account.service;

import com.example.api.account.domain.BankAccount;
import com.example.api.account.repository.AccountRepository;
import com.example.api.transaction.repository.TransactionRepository;
import com.example.api.user.domain.User;
import com.example.api.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class AccountServiceConcurrencyTest {

    @Autowired
    private AccountService accountService;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    private User testUser;
    private BankAccount testAccount;

    @BeforeEach
    void setUp() {
        // FK 순서 때문에 거래내역 → 계좌 → 유저 순으로 삭제
        transactionRepository.deleteAll();
        accountRepository.deleteAll();
        userRepository.deleteAll();

        testUser = userRepository.save(
                new User("concurrency@test.com", "1234", "tester")
        );

        testAccount = accountRepository.save(
                new BankAccount("1234567890", 10000L, testUser)
        );
    }

    @Test
    @DisplayName("동시에 여러 출금 요청이 들어와도 잔액이 음수가 되지 않는다")
    void withdraw_concurrently() throws InterruptedException {
        int threadCount = 15;
        long withdrawAmount = 1000L;

        ExecutorService executorService = Executors.newFixedThreadPool(10);
        CountDownLatch latch = new CountDownLatch(threadCount);

        for (int i = 0; i < threadCount; i++) {
            executorService.submit(() -> {
                try {
                    accountService.withdraw(testUser, testAccount.getAccountNumber(), withdrawAmount);
                } catch (Exception e) {
                    // 잔액 부족 등으로 실패 가능 → 테스트 목적상 무시
                } finally {
                    latch.countDown();
                }
            });
        }

        latch.await();
        executorService.shutdown();

        BankAccount result = accountRepository.findByAccountNumber(testAccount.getAccountNumber());

        assertThat(result).isNotNull();
        assertThat(result.getBalance()).isGreaterThanOrEqualTo(0L);
        assertThat(result.getBalance()).isEqualTo(0L);
    }
}