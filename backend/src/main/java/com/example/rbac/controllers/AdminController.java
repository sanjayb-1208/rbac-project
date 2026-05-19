package com.example.rbac.controllers;

import com.example.rbac.models.User;
import com.example.rbac.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin") // Base path indicates this is an administrative zone
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // 1. Inject the BCrypt engine

    // Only accessible by ADMIN once security is fully turned on
    @PostMapping("/create-user")
    public ResponseEntity<?> createUserByAdmin(@RequestBody Map<String, String> requestData) {
        String username = requestData.get("username");
        String password = requestData.get("password");
        String role = requestData.get("role");

        // Check if the username already exists
        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }

        // Validate the role format
        if (!role.equals("ADMIN") && !role.equals("MANAGER") && !role.equals("OPERATOR")) {
            return ResponseEntity.badRequest().body("Error: Invalid Role! Choose ADMIN, MANAGER, or OPERATOR.");
        }

        // 2. Scramble the password before saving!
        String hashedPassword = passwordEncoder.encode(password);

        // Create and save the new user record using the encrypted password
        User newUser = new User(username, hashedPassword, role);
        userRepository.save(newUser);

        return ResponseEntity.ok("Admin successfully created a new user with role: " + role);
    }

    // Endpoint to fetch all users from Atlas
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }
    @DeleteMapping("/clear-database")
    public ResponseEntity<?> clearDatabase() {
        userRepository.deleteAll();
        return ResponseEntity.ok("Database wiped clean! All plain-text users are gone.");
    }
}