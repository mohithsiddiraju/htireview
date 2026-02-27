package com.example.studentreview.dto;

import jakarta.validation.constraints.NotNull;

public class ReviewScoreRequest {

    @NotNull
    private Long criterionId;

    @NotNull
    private Double score;

    private String comment;

    public ReviewScoreRequest() {
    }

    public Long getCriterionId() {
        return criterionId;
    }

    public void setCriterionId(Long criterionId) {
        this.criterionId = criterionId;
    }

    public Double getScore() {
        return score;
    }

    public void setScore(Double score) {
        this.score = score;
    }

    public String getComment() {
        return comment;
    }

    public void setComment(String comment) {
        this.comment = comment;
    }
}

