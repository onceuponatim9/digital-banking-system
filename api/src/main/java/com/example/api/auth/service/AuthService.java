package com.example.api.auth.service;

import com.example.api.auth.dto.AuthResponse;
import com.example.api.auth.dto.LoginRequest;
import com.example.api.auth.dto.SignupRequest;
import com.example.api.auth.jwt.JwtTokenProvider;
import com.example.api.user.domain.User;
import com.example.api.user.service.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserService userService,
                       JwtTokenProvider jwtTokenProvider,
                       PasswordEncoder passwordEncoder) {
        this.userService = userService;
        this.jwtTokenProvider = jwtTokenProvider;
        this.passwordEncoder = passwordEncoder;
    }

    // 회원가입
    public void signup(SignupRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        String name = req.getName().trim();

        userService.checkDuplicateEmail(email);

        String hashed = passwordEncoder.encode(req.getPassword());

        userService.createUser(email, hashed, name);
    }

    // 로그인 + 토큰 발급
    public AuthResponse login(LoginRequest request) {
        String email = request.getEmail().trim().toLowerCase();

        User user = userService.findByEmail(email);

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("이메일 또는 비밀번호가 올바르지 않습니다.");
        }

        String token = jwtTokenProvider.generateToken(user);
        return new AuthResponse(token);
    }
}