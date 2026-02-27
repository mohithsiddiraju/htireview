package com.example.studentreview.dto;

public class ReviewerProjectDto {

    private Long id;
    private String title;
    private String reviewNumber;
    private boolean review1Active;
    private boolean review2Active;
    private boolean review3Active;

    public ReviewerProjectDto() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getReviewNumber() {
        return reviewNumber;
    }

    public void setReviewNumber(String reviewNumber) {
        this.reviewNumber = reviewNumber;
    }

    public boolean isReview1Active() {
        return review1Active;
    }

    public void setReview1Active(boolean review1Active) {
        this.review1Active = review1Active;
    }

    public boolean isReview2Active() {
        return review2Active;
    }

    public void setReview2Active(boolean review2Active) {
        this.review2Active = review2Active;
    }

    public boolean isReview3Active() {
        return review3Active;
    }

    public void setReview3Active(boolean review3Active) {
        this.review3Active = review3Active;
    }
}

