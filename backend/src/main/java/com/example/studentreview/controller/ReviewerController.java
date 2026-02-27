package com.example.studentreview.controller;

import com.example.studentreview.domain.Review;
import com.example.studentreview.dto.ReviewRequest;
import com.example.studentreview.dto.ReviewerProjectDto;
import com.example.studentreview.service.ReviewerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviewer")
@CrossOrigin
public class ReviewerController {

    private final ReviewerService reviewerService;

    public ReviewerController(ReviewerService reviewerService) {
        this.reviewerService = reviewerService;
    }

    @GetMapping("/projects")
    public List<ReviewerProjectDto> getProjectsForReviewer(@RequestParam Long reviewerId) {
        return reviewerService.getProjectsForReviewer(reviewerId);
    }

    @PostMapping("/reviews")
    public ResponseEntity<Review> submitReview(@Valid @RequestBody ReviewRequest request) {
        Review saved = reviewerService.submitReview(request);
        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }
}

