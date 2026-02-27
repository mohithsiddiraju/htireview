package com.example.studentreview.repository;

import com.example.studentreview.domain.Project;
import com.example.studentreview.domain.Review;
import com.example.studentreview.domain.Reviewer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByReviewer(Reviewer reviewer);

    List<Review> findByProject(Project project);
}

