package com.example.studentreview.dto;

import jakarta.validation.constraints.NotNull;

import java.util.ArrayList;
import java.util.List;

public class ReviewRequest {

    @NotNull
    private Long projectId;

    @NotNull
    private Long reviewerId;

    @NotNull
    private Long rubricId;

    @NotNull
    private Long studentId;

    @NotNull
    private String reviewNumber;

    private String overallComment;

    @NotNull
    private List<ReviewScoreRequest> scores = new ArrayList<>();

    public ReviewRequest() {
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public Long getReviewerId() {
        return reviewerId;
    }

    public void setReviewerId(Long reviewerId) {
        this.reviewerId = reviewerId;
    }

    public Long getRubricId() {
        return rubricId;
    }

    public void setRubricId(Long rubricId) {
        this.rubricId = rubricId;
    }

    public Long getStudentId() {
        return studentId;
    }

    public void setStudentId(Long studentId) {
        this.studentId = studentId;
    }

    public String getReviewNumber() {
        return reviewNumber;
    }

    public void setReviewNumber(String reviewNumber) {
        this.reviewNumber = reviewNumber;
    }

    public String getOverallComment() {
        return overallComment;
    }

    public void setOverallComment(String overallComment) {
        this.overallComment = overallComment;
    }

    public List<ReviewScoreRequest> getScores() {
        return scores;
    }

    public void setScores(List<ReviewScoreRequest> scores) {
        this.scores = scores;
    }
}

