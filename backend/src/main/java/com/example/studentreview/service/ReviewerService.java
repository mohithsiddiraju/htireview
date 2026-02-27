package com.example.studentreview.service;

import com.example.studentreview.domain.*;
import com.example.studentreview.dto.ReviewRequest;
import com.example.studentreview.dto.ReviewScoreRequest;
import com.example.studentreview.dto.ReviewerProjectDto;
import com.example.studentreview.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class ReviewerService {

    private final ProjectRepository projectRepository;
    private final StudentRepository studentRepository;
    private final ReviewerRepository reviewerRepository;
    private final RubricRepository rubricRepository;
    private final RubricCriterionRepository rubricCriterionRepository;
    private final ReviewRepository reviewRepository;

    public ReviewerService(ProjectRepository projectRepository,
                           StudentRepository studentRepository,
                           ReviewerRepository reviewerRepository,
                           RubricRepository rubricRepository,
                           RubricCriterionRepository rubricCriterionRepository,
                           ReviewRepository reviewRepository) {
        this.projectRepository = projectRepository;
        this.studentRepository = studentRepository;
        this.reviewerRepository = reviewerRepository;
        this.rubricRepository = rubricRepository;
        this.rubricCriterionRepository = rubricCriterionRepository;
        this.reviewRepository = reviewRepository;
    }

    public List<ReviewerProjectDto> getProjectsForReviewer(Long reviewerId) {
        reviewerRepository.findById(reviewerId)
                .orElseThrow(() -> new IllegalArgumentException("Reviewer not found: " + reviewerId));
        LocalDateTime now = LocalDateTime.now();
        return projectRepository.findAll().stream()
                .filter(p -> isWindowActive(p.getReview1Start(), p.getReview1End(), now)
                        || isWindowActive(p.getReview2Start(), p.getReview2End(), now)
                        || isWindowActive(p.getReview3Start(), p.getReview3End(), now))
                .map(p -> {
                    ReviewerProjectDto dto = new ReviewerProjectDto();
                    dto.setId(p.getId());
                    dto.setTitle(p.getTitle());
                    dto.setReviewNumber(p.getReviewNumber());
                    dto.setReview1Active(isWindowActive(p.getReview1Start(), p.getReview1End(), now));
                    dto.setReview2Active(isWindowActive(p.getReview2Start(), p.getReview2End(), now));
                    dto.setReview3Active(isWindowActive(p.getReview3Start(), p.getReview3End(), now));
                    return dto;
                })
                .collect(Collectors.toList());
    }

    public Review submitReview(ReviewRequest request) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new IllegalArgumentException("Project not found: " + request.getProjectId()));
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new IllegalArgumentException("Student not found: " + request.getStudentId()));
        Reviewer reviewer = reviewerRepository.findById(request.getReviewerId())
                .orElseThrow(() -> new IllegalArgumentException("Reviewer not found: " + request.getReviewerId()));
        Rubric rubric = rubricRepository.findById(request.getRubricId())
                .orElseThrow(() -> new IllegalArgumentException("Rubric not found: " + request.getRubricId()));

        String reviewNumber = request.getReviewNumber();
        if (!"R1".equals(reviewNumber) && !"R2".equals(reviewNumber) && !"R3".equals(reviewNumber)) {
            throw new IllegalArgumentException("Invalid reviewNumber, expected R1/R2/R3");
        }

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime start = null;
        LocalDateTime end = null;
        if ("R1".equals(reviewNumber)) {
            start = project.getReview1Start();
            end = project.getReview1End();
        } else if ("R2".equals(reviewNumber)) {
            start = project.getReview2Start();
            end = project.getReview2End();
        } else if ("R3".equals(reviewNumber)) {
            start = project.getReview3Start();
            end = project.getReview3End();
        }
        if (start == null || end == null || now.isBefore(start) || now.isAfter(end)) {
            throw new IllegalArgumentException("Review window is not active for " + reviewNumber);
        }

        Review review = new Review();
        review.setProject(project);
        review.setStudent(student);
        review.setReviewer(reviewer);
        review.setRubric(rubric);
        review.setReviewDate(now);
        review.setReviewNumber(reviewNumber);
        review.setOverallComment(request.getOverallComment());

        double total = 0.0;

        for (ReviewScoreRequest scoreRequest : request.getScores()) {
            RubricCriterion criterion = rubricCriterionRepository.findById(scoreRequest.getCriterionId())
                    .orElseThrow(() -> new IllegalArgumentException("Criterion not found: " + scoreRequest.getCriterionId()));

            ReviewScore score = new ReviewScore();
            score.setReview(review);
            score.setCriterion(criterion);
            score.setScore(scoreRequest.getScore());
            score.setComment(scoreRequest.getComment());

            review.getScores().add(score);

            double weight = criterion.getWeightPercentage() != null ? criterion.getWeightPercentage() / 100.0 : 1.0;
            total += scoreRequest.getScore() * weight;
        }

        review.setTotalScore(total);
        return reviewRepository.save(review);
    }

    private boolean isWindowActive(LocalDateTime start, LocalDateTime end, LocalDateTime now) {
        if (start == null || end == null) {
            return false;
        }
        return (!now.isBefore(start)) && (!now.isAfter(end));
    }
}

