package com.example.api.auth.controller;

import com.example.api.auth.dto.AuthResponse;
import com.example.api.auth.dto.LoginRequest;
import com.example.api.auth.dto.SignupRequest;
import com.example.api.auth.service.AuthService;
import com.example.api.common.response.ApiResponse;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }
    
    @PostMapping("/signup")
    public ApiResponse<String> signup(@Valid @RequestBody SignupRequest req) {
        authService.signup(req);
        return new ApiResponse<>("회원가입 성공");
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request) {
        return authService.login(request);
    }
    
}
