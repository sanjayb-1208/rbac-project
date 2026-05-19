package com.example.rbac.controllers;

import com.example.rbac.models.User;
import com.example.rbac.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional; // Make sure to import this!

@RestController
@RequestMapping("/api/admin") // Base path indicates this is an administrative zone
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // Inject the BCrypt engine

    // --- 1. CREATE USER ---
    @PostMapping("/create-user")
    public ResponseEntity<?> createUserByAdmin(@RequestBody Map<String, String> requestData) {
        String username = requestData.get("username");
        String password = requestData.get("password");
        String role = requestData.get("role");

        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body("Error: Username is already taken!");
        }

        if (!role.equals("ADMIN") && !role.equals("MANAGER") && !role.equals("OPERATOR")) {
            return ResponseEntity.badRequest().body("Error: Invalid Role! Choose ADMIN, MANAGER, or OPERATOR.");
        }

        String hashedPassword = passwordEncoder.encode(password);
        User newUser = new User(username, hashedPassword, role);
        userRepository.save(newUser);

        return ResponseEntity.ok("Admin successfully created a new user with role: " + role);
    }

    // --- 2. READ USERS ---
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll());
    }

    // --- 3. UPDATE USER ---
    @PutMapping("/update-user/{id}")
    public ResponseEntity<?> updateUsername(@PathVariable String id, @RequestBody Map<String, String> requestData) {
        String newUsername = requestData.get("username");

        if (newUsername == null || newUsername.trim().isEmpty()) {
            return ResponseEntity.badRequest().body("Error: New username cannot be empty.");
        }

        // Step A: Find the user we want to update
        Optional<User> optionalUser = userRepository.findById(id);
        if (optionalUser.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: User not found!");
        }

        User userToUpdate = optionalUser.get();

        // Step B: Check if the new username is already taken by somebody else
        Optional<User> existingUser = userRepository.findByUsername(newUsername);
        if (existingUser.isPresent() && !existingUser.get().getId().equals(id)) {
            return ResponseEntity.badRequest().body("Error: That username is already in use by another account!");
        }

        // Step C: Update and save to MongoDB
        userToUpdate.setUsername(newUsername);
        userRepository.save(userToUpdate);

        return ResponseEntity.ok("User successfully updated! New username: " + newUsername);
    }

    // --- 4. DELETE USER ---
    @DeleteMapping("/delete-user/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        if (!userRepository.existsById(id)) {
            return ResponseEntity.badRequest().body("Error: User not found!");
        }

        userRepository.deleteById(id);

        return ResponseEntity.ok("User successfully deleted.");
    }
}