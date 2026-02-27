package com.example.studentreview.dto;

public class ReviewWindowRequest {

    private String reviewNumber; // "R1", "R2", "R3"
    private String startIso;
    private String endIso;

    public ReviewWindowRequest() {
    }

    public String getReviewNumber() {
        return reviewNumber;
    }

    public void setReviewNumber(String reviewNumber) {
        this.reviewNumber = reviewNumber;
    }

    public String getStartIso() {
        return startIso;
    }

    public void setStartIso(String startIso) {
        this.startIso = startIso;
    }

    public String getEndIso() {
        return endIso;
    }

    public void setEndIso(String endIso) {
        this.endIso = endIso;
    }
}

