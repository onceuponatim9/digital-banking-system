package com.example.api.account.controller;

import com.example.api.account.domain.BankAccount;
import com.example.api.account.dto.AccountResponse;
import com.example.api.account.service.AccountService;
import com.example.api.common.response.ApiResponse;
import com.example.api.transaction.dto.TransactionResponse;
import com.example.api.user.domain.User;
import com.example.api.user.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final AccountService accountService;
    private final UserRepository userRepository;

    public AccountController(AccountService accountService,
                             UserRepository userRepository) {
        this.accountService = accountService;
        this.userRepository = userRepository;
    }

    // 계좌 생성
    @PostMapping
    public ApiResponse<AccountResponse> createAccount() {
        User user = getCurrentUserOrThrow();
        BankAccount account = accountService.createAccount(user);
        return new ApiResponse<>(new AccountResponse(account));
    }

    // 내 계좌 목록 조회
    @GetMapping
    public ApiResponse<List<AccountResponse>> getMyAccounts() {
        User user = getCurrentUserOrThrow();
        List<BankAccount> accounts = accountService.getAccounts(user);
        List<AccountResponse> response = accounts.stream()
                .map(AccountResponse::new)
                .collect(Collectors.toList());
        return new ApiResponse<>(response);
    }

    // 계좌 단건 조회
    @GetMapping("/{accountNumber}")
    public ApiResponse<AccountResponse> getAccount(@PathVariable String accountNumber) {
        User user = getCurrentUserOrThrow();
        BankAccount account = accountService.getAccount(user, accountNumber);
        return new ApiResponse<>(new AccountResponse(account));
    }

    // 입금
    @PostMapping("/{accountNumber}/deposit")
    public ApiResponse<String> deposit(
            @PathVariable String accountNumber,
            @RequestParam Long amount
    ) {
        User user = getCurrentUserOrThrow();
        accountService.deposit(user, accountNumber, amount);
        return new ApiResponse<>("입금 성공");
    }

    // 출금
    @PostMapping("/{accountNumber}/withdraw")
    public ApiResponse<String> withdraw(
            @PathVariable String accountNumber,
            @RequestParam Long amount
    ) {
        User user = getCurrentUserOrThrow();
        accountService.withdraw(user, accountNumber, amount);
        return new ApiResponse<>("출금 성공");
    }

    // 잔액 조회
    @GetMapping("/{accountNumber}/balance")
    public ApiResponse<Long> getBalance(@PathVariable String accountNumber) {
        User user = getCurrentUserOrThrow();
        Long balance = accountService.getBalance(user, accountNumber);
        return new ApiResponse<>(balance);
    }

    // 거래내역 조회
    @GetMapping("/{accountNumber}/transactions")
    public ApiResponse<List<TransactionResponse>> getTransactions(
            @PathVariable String accountNumber
    ) {
        User user = getCurrentUserOrThrow();
        List<TransactionResponse> list = accountService.getTransactions(user, accountNumber);
        return new ApiResponse<>(list);
    }

    // 거래내역 페이징 조회
    @GetMapping("/{accountNumber}/transactions/paged")
    public ApiResponse<Page<TransactionResponse>> getTransactionsPaged(
            @PathVariable String accountNumber,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        User user = getCurrentUserOrThrow();
        Page<TransactionResponse> result =
                accountService.getTransactionsPaged(user, accountNumber, page, size);
        return new ApiResponse<>(result);
    }

    // 계좌 이체
    @PostMapping("/transfer")
    public ApiResponse<String> transfer(
            @RequestParam String from,
            @RequestParam String to,
            @RequestParam Long amount
    ) {
        User user = getCurrentUserOrThrow();
        accountService.transfer(user, from, to, amount);
        return new ApiResponse<>("이체 성공");
    }

    // 현재 로그인 유저 조회
    private User getCurrentUserOrThrow() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated()) {
            throw new IllegalStateException("로그인이 필요합니다.");
        }

        Object principal = auth.getPrincipal();

        if ("anonymousUser".equals(principal)) {
            throw new IllegalStateException("로그인이 필요합니다.");
        }

        if (principal instanceof User) {
            User p = (User) principal;

            if (p.getId() != null) {
                return userRepository.findById(p.getId())
                        .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다: id=" + p.getId()));
            }

            if (p.getEmail() != null && !p.getEmail().isBlank()) {
                return userRepository.findByEmail(p.getEmail())
                        .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다: " + p.getEmail()));
            }

            throw new IllegalStateException("인증 사용자 정보가 올바르지 않습니다.");
        }

        if (principal instanceof org.springframework.security.core.userdetails.UserDetails) {
            String email = ((org.springframework.security.core.userdetails.UserDetails) principal).getUsername();
            return userRepository.findByEmail(email)
                    .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다: " + email));
        }

        if (principal instanceof String) {
            String email = (String) principal;
            return userRepository.findByEmail(email)
                    .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다: " + email));
        }

        String name = auth.getName();
        return userRepository.findByEmail(name)
                .orElseThrow(() -> new IllegalStateException("사용자를 찾을 수 없습니다: " + name));
    }
}