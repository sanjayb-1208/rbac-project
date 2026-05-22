package com.example.rbac.controllers;

import com.example.rbac.models.Transaction;
import com.example.rbac.repositories.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionRepository transactionRepository;

    // ==========================================
    //          OPERATOR ENDPOINTS
    // ==========================================

    @PostMapping("/create")
    public ResponseEntity<?> createTransaction(@RequestBody Map<String, Object> requestData) {
        double amount = Double.parseDouble(requestData.get("amount").toString());
        String receiver = requestData.get("receiver").toString();
        String description = requestData.get("description").toString();

        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();

        Transaction newTransaction = new Transaction(amount, receiver, description, currentUsername);
        transactionRepository.save(newTransaction);

        return ResponseEntity.ok("Transaction created successfully by: " + currentUsername);
    }

    @GetMapping("/my-transactions")
    public ResponseEntity<?> getMyTransactions() {
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        // Fetch only the transactions tied to this specific operator
        List<Transaction> myTransactions = transactionRepository.findByCreatedBy(currentUsername);
        return ResponseEntity.ok(myTransactions);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<?> updateTransaction(@PathVariable String id, @RequestBody Map<String, Object> requestData) {
        String currentUsername = SecurityContextHolder.getContext().getAuthentication().getName();
        Optional<Transaction> optionalTransaction = transactionRepository.findById(id);

        if (optionalTransaction.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: Transaction not found!");
        }

        Transaction transaction = optionalTransaction.get();

        // Security Check 1: Ensure the operator actually owns this transaction
        if (!transaction.getCreatedBy().equals(currentUsername)) {
            return ResponseEntity.status(403).body("Error: You can only update your own transactions!");
        }

        // Security Check 2: ONLY allow updates if the transaction is REJECTED
        if (!transaction.getStatus().equals("REJECTED")) {
            return ResponseEntity.badRequest().body("Error: You can only update a transaction if it has been REJECTED by a manager.");
        }

        // Apply updates if they exist in the request
        if (requestData.containsKey("amount")) {
            transaction.setAmount(Double.parseDouble(requestData.get("amount").toString()));
        }
        if (requestData.containsKey("receiver")) {
            transaction.setReceiver(requestData.get("receiver").toString());
        }
        if (requestData.containsKey("description")) {
            transaction.setDescription(requestData.get("description").toString());
        }

        // State Machine Rule: Forcibly reset the status back to PENDING for re-review
        transaction.setStatus("PENDING");

        transactionRepository.save(transaction);
        return ResponseEntity.ok("Transaction updated successfully and moved back to PENDING state!");
    }


    // ==========================================
    //          MANAGER ENDPOINTS
    // ==========================================

    @GetMapping("/all")
    public ResponseEntity<?> getAllTransactions() {
        // Managers can see everything
        return ResponseEntity.ok(transactionRepository.findAll());
    }

    @PutMapping("/review/{id}")
    public ResponseEntity<?> reviewTransaction(@PathVariable String id, @RequestBody Map<String, String> requestData) {
        Optional<Transaction> optionalTransaction = transactionRepository.findById(id);

        if (optionalTransaction.isEmpty()) {
            return ResponseEntity.badRequest().body("Error: Transaction not found!");
        }

        String newStatus = requestData.get("status");

        if (!newStatus.equals("ACCEPTED") && !newStatus.equals("REJECTED")) {
            return ResponseEntity.badRequest().body("Error: Status must be ACCEPTED or REJECTED");
        }

        Transaction transaction = optionalTransaction.get();
        transaction.setStatus(newStatus);
        transactionRepository.save(transaction);

        return ResponseEntity.ok("Transaction " + id + " has been marked as " + newStatus);
    }
}