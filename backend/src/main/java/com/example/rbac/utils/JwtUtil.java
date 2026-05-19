package com.example.rbac.utils;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Component // Tells Spring Boot to manage this helper class for us
public class JwtUtil {

    // 1. Generate a secure cryptographic signing key automatically
    private final Key key = Keys.secretKeyFor(SignatureAlgorithm.HS256);

    // 2. Set token expiration time to 24 hours (in milliseconds)
    private final long expirationTime = 86400000;

    // 3. Generate a token when a user logs in successfully
    public String generateToken(String username, String role) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("role", role); // Embed the user's role straight into the token payload

        return Jwts.builder()
                .setClaims(claims)
                .setSubject(username)
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + expirationTime))
                .signWith(key) // Digitally sign the token using our secret key
                .compact(); // Squish it into a single encrypted string
    }

    // 4. Extract the username from an incoming token
    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    // 5. Extract the user's role from an incoming token
    public String extractRole(String token) {
        return extractAllClaims(token).get("role", String.class);
    }

    // 6. Check if the token has expired
    public boolean isTokenExpired(String token) {
        return extractAllClaims(token).getExpiration().before(new Date());
    }

    // Helper method to read the encrypted data (Claims) inside the token
    private Claims extractAllClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(key)
                .build()
                .parseClaimsJws(token)
                .getBody();
    }
}