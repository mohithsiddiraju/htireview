package com.example.studentreview.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "projects")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    // Optional label (e.g. course review group)
    private String reviewNumber;

    // Review windows for three review rounds
    private LocalDateTime review1Start;
    private LocalDateTime review1End;
    private LocalDateTime review2Start;
    private LocalDateTime review2End;
    private LocalDateTime review3Start;
    private LocalDateTime review3End;

    @ManyToMany
    @JoinTable(
            name = "project_students",
            joinColumns = @JoinColumn(name = "project_id"),
            inverseJoinColumns = @JoinColumn(name = "student_id")
    )
    @JsonIgnore
    private Set<Student> students = new HashSet<>();

    public Project() {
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

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getReviewNumber() {
        return reviewNumber;
    }

    public void setReviewNumber(String reviewNumber) {
        this.reviewNumber = reviewNumber;
    }

    public LocalDateTime getReview1Start() {
        return review1Start;
    }

    public void setReview1Start(LocalDateTime review1Start) {
        this.review1Start = review1Start;
    }

    public LocalDateTime getReview1End() {
        return review1End;
    }

    public void setReview1End(LocalDateTime review1End) {
        this.review1End = review1End;
    }

    public LocalDateTime getReview2Start() {
        return review2Start;
    }

    public void setReview2Start(LocalDateTime review2Start) {
        this.review2Start = review2Start;
    }

    public LocalDateTime getReview2End() {
        return review2End;
    }

    public void setReview2End(LocalDateTime review2End) {
        this.review2End = review2End;
    }

    public LocalDateTime getReview3Start() {
        return review3Start;
    }

    public void setReview3Start(LocalDateTime review3Start) {
        this.review3Start = review3Start;
    }

    public LocalDateTime getReview3End() {
        return review3End;
    }

    public void setReview3End(LocalDateTime review3End) {
        this.review3End = review3End;
    }

    public Set<Student> getStudents() {
        return students;
    }

    public void setStudents(Set<Student> students) {
        this.students = students;
    }
}

