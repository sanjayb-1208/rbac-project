package com.example.rbac.controllers;

import com.example.rbac.models.LoginRequest;
import com.example.rbac.models.User;
import com.example.rbac.repositories.UserRepository;
import com.example.rbac.utils.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtil jwtUtil; // Wire in our JWT utility bean

    @Autowired
    private PasswordEncoder passwordEncoder; // 1. Inject the BCrypt engine here

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        // 1. Look for the user in your Atlas database
        Optional<User> userOptional = userRepository.findByUsername(loginRequest.getUsername());

        if (userOptional.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: User not found!");
        }

        User user = userOptional.get();

        // 2. Use BCrypt to securely verify the typed password against the database hash
        if (!passwordEncoder.matches(loginRequest.getPassword(), user.getPassword())) {
            return ResponseEntity.badRequest().body("Error: Invalid password!");
        }

        // 3. Generate a custom signed token with their username and role
        String token = jwtUtil.generateToken(user.getUsername(), user.getRole());

        // 4. Send the encrypted token string back to the user
        return ResponseEntity.ok(token);
    }
}