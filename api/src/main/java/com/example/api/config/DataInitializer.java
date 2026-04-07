package com.example.api.config;

import com.example.api.user.domain.User;
import com.example.api.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            String email = "test@example.com";
            String rawPassword = "1234";

            userRepository.findByEmail(email).orElseGet(() -> {
                User user = new User(email, passwordEncoder.encode(rawPassword), "Temporary User");
                return userRepository.save(user);
            });
        };
    }
}
