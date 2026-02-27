package com.example.studentreview.controller;

import com.example.studentreview.domain.*;
import com.example.studentreview.dto.DashboardSummaryDto;
import com.example.studentreview.dto.ReviewSummaryDto;
import com.example.studentreview.dto.ReviewWindowRequest;
import com.example.studentreview.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Students

    @PostMapping("/students")
    public ResponseEntity<Student> createStudent(@Valid @RequestBody Student student) {
        return new ResponseEntity<>(adminService.createStudent(student), HttpStatus.CREATED);
    }

    @GetMapping("/students")
    public List<Student> getStudents() {
        return adminService.getAllStudents();
    }

    // Projects

    @PostMapping("/projects")
    public ResponseEntity<Project> createProject(@Valid @RequestBody Project project) {
        return new ResponseEntity<>(adminService.createProject(project), HttpStatus.CREATED);
    }

    @GetMapping("/projects")
    public List<Project> getProjects() {
        return adminService.getAllProjects();
    }

    @PostMapping("/projects/{projectId}/students/{studentId}")
    public ResponseEntity<Project> assignStudentToProject(@PathVariable Long projectId,
                                                          @PathVariable Long studentId) {
        return new ResponseEntity<>(adminService.assignStudentToProject(projectId, studentId), HttpStatus.OK);
    }

    @GetMapping("/projects/{projectId}/students")
    public List<Student> getStudentsForProject(@PathVariable Long projectId) {
        return adminService.getStudentsForProject(projectId);
    }

    // Reviewers

    @PostMapping("/reviewers")
    public ResponseEntity<Reviewer> createReviewer(@Valid @RequestBody Reviewer reviewer) {
        return new ResponseEntity<>(adminService.createReviewer(reviewer), HttpStatus.CREATED);
    }

    @GetMapping("/reviewers")
    public List<Reviewer> getReviewers() {
        return adminService.getAllReviewers();
    }

    // Rubrics

    @PostMapping("/rubrics")
    public ResponseEntity<Rubric> createRubric(@Valid @RequestBody Rubric rubric) {
        return new ResponseEntity<>(adminService.createRubric(rubric), HttpStatus.CREATED);
    }

    @GetMapping("/rubrics")
    public List<Rubric> getRubrics() {
        return adminService.getAllRubrics();
    }

    @PostMapping("/rubrics/{rubricId}/criteria")
    public ResponseEntity<RubricCriterion> addCriterion(@PathVariable Long rubricId,
                                                        @Valid @RequestBody RubricCriterion criterion) {
        return new ResponseEntity<>(adminService.addCriterionToRubric(rubricId, criterion), HttpStatus.CREATED);
    }

    // Dashboard

    @GetMapping("/dashboard/summary")
    public DashboardSummaryDto getDashboardSummary() {
        return adminService.getDashboardSummary();
    }

    // CSV Imports

    @PostMapping(value = "/import/students", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Integer> importStudents(@RequestParam("file") MultipartFile file) throws Exception {
        int count = adminService.importStudentsFromCsv(file.getInputStream());
        return new ResponseEntity<>(count, HttpStatus.OK);
    }

    @PostMapping(value = "/import/projects", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Integer> importProjects(@RequestParam("file") MultipartFile file) throws Exception {
        int count = adminService.importProjectsFromCsv(file.getInputStream());
        return new ResponseEntity<>(count, HttpStatus.OK);
    }

    @PostMapping(value = "/import/reviewers", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Integer> importReviewers(@RequestParam("file") MultipartFile file) throws Exception {
        int count = adminService.importReviewersFromCsv(file.getInputStream());
        return new ResponseEntity<>(count, HttpStatus.OK);
    }

    @PostMapping(value = "/import/project-students", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Integer> importProjectStudents(@RequestParam("file") MultipartFile file) throws Exception {
        int count = adminService.importProjectStudentMappingsFromCsv(file.getInputStream());
        return new ResponseEntity<>(count, HttpStatus.OK);
    }

    @PostMapping("/projects/{projectId}/review-window")
    public ResponseEntity<Project> updateReviewWindow(@PathVariable Long projectId,
                                                      @RequestBody ReviewWindowRequest request) {
        Project updated = adminService.updateReviewWindow(projectId, request);
        return new ResponseEntity<>(updated, HttpStatus.OK);
    }

    // Reviews overview

    @GetMapping("/reviews/summary")
    public List<ReviewSummaryDto> getReviewSummaries() {
        return adminService.getAllReviewSummaries();
    }

    @GetMapping(value = "/reviews/export", produces = "text/csv")
    public ResponseEntity<String> exportReviewsCsv() {
        String csv = adminService.exportReviewSummariesAsCsv();
        return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=\"student-marks.csv\"")
                .body(csv);
    }
}

