package com.applebay.applebay_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.applebay.applebay_backend.entity.Enrollment;
import com.applebay.applebay_backend.service.EnrollmentService;

@RestController
@RequestMapping("/api/enrollments")
@CrossOrigin(origins = "http://localhost:3000")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    public EnrollmentController(
            EnrollmentService enrollmentService) {
        this.enrollmentService = enrollmentService;
    }

    // Get all enrollments
    @GetMapping
    public List<Enrollment> getAllEnrollments() {
        return enrollmentService.getAllEnrollments();
    }

    // Get enrollment by ID
    @GetMapping("/{id}")
    public Enrollment getEnrollmentById(
            @PathVariable Long id) {
        return enrollmentService.getEnrollmentById(id);
    }

    // Get enrollments by student ID
    @GetMapping("/student/{studentId}")
    public List<Enrollment> getEnrollmentsByStudent(
            @PathVariable Long studentId) {
        return enrollmentService
                .getEnrollmentsByStudent(studentId);
    }

    // Get enrollments by batch ID
    @GetMapping("/batch/{batchId}")
    public List<Enrollment> getEnrollmentsByBatch(
            @PathVariable Long batchId) {
        return enrollmentService
                .getEnrollmentsByBatch(batchId);
    }

    // Get enrollments by course ID
    @GetMapping("/course/{courseId}")
    public List<Enrollment> getEnrollmentsByCourse(
            @PathVariable Long courseId) {
        return enrollmentService
                .getEnrollmentsByCourse(courseId);
    }

    // Add new enrollment
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Enrollment addEnrollment(
            @RequestBody Enrollment enrollment) {
        return enrollmentService.addEnrollment(enrollment);
    }
}
