package com.example.api.auth.domain;

import com.example.api.user.domain.User;
import jakarta.persistence.*;

@Entity
public class RefreshToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 512)
    private String token;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    protected RefreshToken() {}

    public RefreshToken(User user, String token) {
        this.user = user;
        this.token = token;
    }

    public void updateToken(String newToken) {
        this.token = newToken;
    }

    public Long getId() {
        return id;
    }

    public String getToken() {
        return token;
    }

    public User getUser() {
        return user;
    }
}
