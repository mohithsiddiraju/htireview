package com.example.studentreview.service;

import com.example.studentreview.domain.*;
import com.example.studentreview.dto.DashboardSummaryDto;
import com.example.studentreview.dto.ReviewSummaryDto;
import com.example.studentreview.dto.ReviewWindowRequest;
import com.example.studentreview.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.util.ArrayList;
import java.util.List;
import java.time.LocalDateTime;

@Service
@Transactional
public class AdminService {

    private final StudentRepository studentRepository;
    private final ProjectRepository projectRepository;
    private final ReviewerRepository reviewerRepository;
    private final RubricRepository rubricRepository;
    private final RubricCriterionRepository rubricCriterionRepository;
    private final ReviewRepository reviewRepository;

    public AdminService(StudentRepository studentRepository,
                        ProjectRepository projectRepository,
                        ReviewerRepository reviewerRepository,
                        RubricRepository rubricRepository,
                        RubricCriterionRepository rubricCriterionRepository,
                        ReviewRepository reviewRepository) {
        this.studentRepository = studentRepository;
        this.projectRepository = projectRepository;
        this.reviewerRepository = reviewerRepository;
        this.rubricRepository = rubricRepository;
        this.rubricCriterionRepository = rubricCriterionRepository;
        this.reviewRepository = reviewRepository;
    }

    public Student createStudent(Student student) {
        return studentRepository.save(student);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Project createProject(Project project) {
        return projectRepository.save(project);
    }

    public List<Project> getAllProjects() {
        return projectRepository.findAll();
    }

    public Reviewer createReviewer(Reviewer reviewer) {
        return reviewerRepository.save(reviewer);
    }

    public List<Reviewer> getAllReviewers() {
        return reviewerRepository.findAll();
    }

    public Rubric createRubric(Rubric rubric) {
        return rubricRepository.save(rubric);
    }

    public List<Rubric> getAllRubrics() {
        return rubricRepository.findAll();
    }

    public RubricCriterion addCriterionToRubric(Long rubricId, RubricCriterion criterion) {
        Rubric rubric = rubricRepository.findById(rubricId)
                .orElseThrow(() -> new IllegalArgumentException("Rubric not found: " + rubricId));
        criterion.setRubric(rubric);
        RubricCriterion saved = rubricCriterionRepository.save(criterion);
        rubric.getCriteria().add(saved);
        return saved;
    }

    public Project assignStudentToProject(Long projectId, Long studentId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found: " + projectId));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new IllegalArgumentException("Student not found: " + studentId));

        project.getStudents().add(student);
        return projectRepository.save(project);
    }

    public List<Student> getStudentsForProject(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found: " + projectId));
        return List.copyOf(project.getStudents());
    }

    public DashboardSummaryDto getDashboardSummary() {
        long studentCount = studentRepository.count();
        long projectCount = projectRepository.count();
        long reviewerCount = reviewerRepository.count();
        long rubricCount = rubricRepository.count();
        long reviewCount = reviewRepository.count();

        return new DashboardSummaryDto(
                studentCount,
                projectCount,
                reviewerCount,
                rubricCount,
                reviewCount
        );
    }

    public int importStudentsFromCsv(InputStream inputStream) throws IOException {
        int count = 0;
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream));
             CSVParser parser = CSVFormat.DEFAULT
                     .withFirstRecordAsHeader()
                     .withIgnoreEmptyLines()
                     .withTrim()
                     .parse(reader)) {
            for (CSVRecord record : parser) {
                String name = record.get("name");
                String email = record.get("email");
                String rollNumber = record.get("rollNumber");
                if (name == null || rollNumber == null || name.isBlank() || rollNumber.isBlank()) {
                    continue;
                }
                Student student = new Student();
                student.setName(name);
                student.setEmail(email);
                student.setRollNumber(rollNumber);
                studentRepository.save(student);
                count++;
            }
        }
        return count;
    }

    public int importProjectsFromCsv(InputStream inputStream) throws IOException {
        int count = 0;
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream));
             CSVParser parser = CSVFormat.DEFAULT
                     .withFirstRecordAsHeader()
                     .withIgnoreEmptyLines()
                     .withTrim()
                     .parse(reader)) {
            for (CSVRecord record : parser) {
                String title = record.get("title");
                if (title == null || title.isBlank()) {
                    continue;
                }
                String description = record.isMapped("description") ? record.get("description") : null;
                String reviewNumber = record.isMapped("reviewNumber") ? record.get("reviewNumber") : null;

                Project project = projectRepository.findByTitle(title).orElseGet(Project::new);
                project.setTitle(title);
                project.setDescription(description);
                project.setReviewNumber(reviewNumber);
                projectRepository.save(project);
                count++;
            }
        }
        return count;
    }

    public int importReviewersFromCsv(InputStream inputStream) throws IOException {
        int count = 0;
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream));
             CSVParser parser = CSVFormat.DEFAULT
                     .withFirstRecordAsHeader()
                     .withIgnoreEmptyLines()
                     .withTrim()
                     .parse(reader)) {
            for (CSVRecord record : parser) {
                String name = record.get("name");
                String email = record.get("email");
                String username = record.get("username");
                String password = record.get("password");
                if (name == null || username == null || password == null
                        || name.isBlank() || username.isBlank() || password.isBlank()) {
                    continue;
                }
                Reviewer reviewer = new Reviewer();
                reviewer.setName(name);
                reviewer.setEmail(email);
                reviewer.setUsername(username);
                reviewer.setPassword(password);
                reviewer.setEnabled(true);
                reviewerRepository.save(reviewer);
                count++;
            }
        }
        return count;
    }

    public int importProjectStudentMappingsFromCsv(InputStream inputStream) throws IOException {
        int count = 0;
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(inputStream));
             CSVParser parser = CSVFormat.DEFAULT
                     .withFirstRecordAsHeader()
                     .withIgnoreEmptyLines()
                     .withTrim()
                     .parse(reader)) {
            for (CSVRecord record : parser) {
                String projectTitle = record.get("projectTitle");
                String studentRoll = record.get("studentRollNumber");
                if (projectTitle == null || studentRoll == null
                        || projectTitle.isBlank() || studentRoll.isBlank()) {
                    continue;
                }
                Project project = projectRepository.findByTitle(projectTitle).orElse(null);
                Student student = studentRepository.findByRollNumber(studentRoll).orElse(null);
                if (project == null || student == null) {
                    continue;
                }
                project.getStudents().add(student);
                projectRepository.save(project);
                count++;
            }
        }
        return count;
    }

    public Project updateReviewWindow(Long projectId, ReviewWindowRequest request) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new IllegalArgumentException("Project not found: " + projectId));
        String reviewNumber = request.getReviewNumber();
        if (!"R1".equals(reviewNumber) && !"R2".equals(reviewNumber) && !"R3".equals(reviewNumber)) {
            throw new IllegalArgumentException("Invalid reviewNumber, expected R1/R2/R3");
        }
        LocalDateTime start = LocalDateTime.parse(request.getStartIso());
        LocalDateTime end = LocalDateTime.parse(request.getEndIso());
        if ("R1".equals(reviewNumber)) {
            project.setReview1Start(start);
            project.setReview1End(end);
        } else if ("R2".equals(reviewNumber)) {
            project.setReview2Start(start);
            project.setReview2End(end);
        } else {
            project.setReview3Start(start);
            project.setReview3End(end);
        }
        return projectRepository.save(project);
    }

    public List<ReviewSummaryDto> getAllReviewSummaries() {
        List<Review> reviews = reviewRepository.findAll();
        List<ReviewSummaryDto> result = new ArrayList<>();
        for (Review review : reviews) {
            ReviewSummaryDto dto = new ReviewSummaryDto();
            dto.setReviewId(review.getId());

            Student student = review.getStudent();
            if (student != null) {
                dto.setStudentName(student.getName());
                dto.setStudentRollNumber(student.getRollNumber());
            }

            Project project = review.getProject();
            if (project != null) {
                dto.setProjectTitle(project.getTitle());
                dto.setProjectReviewNumber(project.getReviewNumber());
            }

            Reviewer reviewer = review.getReviewer();
            if (reviewer != null) {
                dto.setReviewerName(reviewer.getName());
            }

            Rubric rubric = review.getRubric();
            if (rubric != null) {
                dto.setRubricName(rubric.getName());
            }

            dto.setTotalScore(review.getTotalScore());
            dto.setReviewNumber(review.getReviewNumber());
            dto.setReviewDate(review.getReviewDate());
            result.add(dto);
        }
        return result;
    }

    public String exportReviewSummariesAsCsv() {
        List<ReviewSummaryDto> summaries = getAllReviewSummaries();
        StringBuilder sb = new StringBuilder();
        sb.append("reviewId,studentName,studentRollNumber,projectTitle,projectReviewNumber,reviewNumber,reviewerName,rubricName,totalScore,reviewDate");
        sb.append("\n");
        for (ReviewSummaryDto dto : summaries) {
            sb.append(nullSafe(dto.getReviewId())).append(",");
            sb.append(escape(dto.getStudentName())).append(",");
            sb.append(escape(dto.getStudentRollNumber())).append(",");
            sb.append(escape(dto.getProjectTitle())).append(",");
            sb.append(escape(dto.getProjectReviewNumber())).append(",");
            sb.append(escape(dto.getReviewNumber())).append(",");
            sb.append(escape(dto.getReviewerName())).append(",");
            sb.append(escape(dto.getRubricName())).append(",");
            sb.append(nullSafe(dto.getTotalScore())).append(",");
            sb.append(dto.getReviewDate() != null ? dto.getReviewDate() : "");
            sb.append("\n");
        }
        return sb.toString();
    }

    private String escape(String value) {
        if (value == null) {
            return "";
        }
        String v = value.replace("\"", "\"\"");
        if (v.contains(",") || v.contains("\"") || v.contains("\n")) {
            return "\"" + v + "\"";
        }
        return v;
    }

    private String nullSafe(Object value) {
        return value == null ? "" : value.toString();
    }
}

