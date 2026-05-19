package com.example.rbac.repositories;

import com.example.rbac.models.Transaction;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List; // Make sure to import this

public interface TransactionRepository extends MongoRepository<Transaction, String> {

    // Spring Data MongoDB will automatically generate the database query for this!
    List<Transaction> findByCreatedBy(String username);
}