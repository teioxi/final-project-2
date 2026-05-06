package com.ems.services;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ems.models.User;
import com.ems.repositories.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // Method to handle registration
    public User registerUser(User user) {
        // NOTE: For a high-grade project, we will eventually add BCrypt here 
        // to securely hash the password before saving it to the database.
        return userRepository.save(user);
    }

    // Method to handle login
    public Optional<User> loginUser(String email, String password) {
        Optional<User> user = userRepository.findByEmail(email);
        
        // Check if user exists and the password matches
        if (user.isPresent() && user.get().getPasswordHash().equals(password)) {
            return user; // Login successful
        }
        return Optional.empty(); // Login failed
    }
}