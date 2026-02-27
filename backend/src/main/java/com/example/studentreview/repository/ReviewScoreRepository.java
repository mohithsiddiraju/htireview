package com.example.studentreview.repository;

import com.example.studentreview.domain.ReviewScore;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewScoreRepository extends JpaRepository<ReviewScore, Long> {
}

