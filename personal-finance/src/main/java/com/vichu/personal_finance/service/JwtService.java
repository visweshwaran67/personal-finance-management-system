package com.vichu.personal_finance.service;

import java.nio.charset.StandardCharsets;
import java.util.Date;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String secretKey;

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(
            secretKey.getBytes(StandardCharsets.UTF_8)
        );
    }

    public String generateToken(String username, String role) {
        return generateToken(username, role, null, 0L);
    }

    public String generateToken(String username, String role, String email) {
        return generateToken(username, role, email, 0L);
    }

    public String generateToken(String username, String role, String email, Long tokenVersion) {
        var builder = Jwts.builder()
            .subject(username)
            .claim("role", role)
            .claim("tv", tokenVersion != null ? tokenVersion : 0L)
            .issuedAt(new Date())
            .expiration(
                new Date(System.currentTimeMillis() + 1000L * 60 * 60)
            );
        if (email != null && !email.isBlank()) {
            builder.claim("email", email);
        }
        return builder
            .signWith(getSigningKey())
            .compact();
    }

    public Claims extractAllClaims(String token) {
        return Jwts.parser()
            .verifyWith(getSigningKey())
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }
}
