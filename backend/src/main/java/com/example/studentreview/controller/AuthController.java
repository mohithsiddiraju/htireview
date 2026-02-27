package com.example.studentreview.controller;

import com.example.studentreview.domain.Reviewer;
import com.example.studentreview.dto.LoginRequest;
import com.example.studentreview.dto.LoginResponse;
import com.example.studentreview.repository.ReviewerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {

    private final ReviewerRepository reviewerRepository;

    public AuthController(ReviewerRepository reviewerRepository) {
        this.reviewerRepository = reviewerRepository;
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        String username = request.getUsername();
        String password = request.getPassword();

        if (username == null || password == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Username and password are required");
        }

        // Simple admin login (no DB record)
        if ("admin".equals(username) && "admin123".equals(password)) {
            return ResponseEntity.ok(new LoginResponse(null, "Administrator", "admin"));
        }

        Reviewer reviewer = reviewerRepository
                .findByUsernameAndPassword(username, password)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (!reviewer.isEnabled()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Reviewer is disabled");
        }

        LoginResponse response = new LoginResponse(
                reviewer.getId(),
                reviewer.getName(),
                "reviewer"
        );
        return ResponseEntity.ok(response);
    }
}

