package com.example.studentreview.dto;

public class DashboardSummaryDto {

    private long studentCount;
    private long projectCount;
    private long reviewerCount;
    private long rubricCount;
    private long reviewCount;

    public DashboardSummaryDto() {
    }

    public DashboardSummaryDto(long studentCount,
                               long projectCount,
                               long reviewerCount,
                               long rubricCount,
                               long reviewCount) {
        this.studentCount = studentCount;
        this.projectCount = projectCount;
        this.reviewerCount = reviewerCount;
        this.rubricCount = rubricCount;
        this.reviewCount = reviewCount;
    }

    public long getStudentCount() {
        return studentCount;
    }

    public void setStudentCount(long studentCount) {
        this.studentCount = studentCount;
    }

    public long getProjectCount() {
        return projectCount;
    }

    public void setProjectCount(long projectCount) {
        this.projectCount = projectCount;
    }

    public long getReviewerCount() {
        return reviewerCount;
    }

    public void setReviewerCount(long reviewerCount) {
        this.reviewerCount = reviewerCount;
    }

    public long getRubricCount() {
        return rubricCount;
    }

    public void setRubricCount(long rubricCount) {
        this.rubricCount = rubricCount;
    }

    public long getReviewCount() {
        return reviewCount;
    }

    public void setReviewCount(long reviewCount) {
        this.reviewCount = reviewCount;
    }
}

