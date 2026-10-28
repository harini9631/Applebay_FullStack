package com.applebay.applebay_backend.controller;

import java.math.BigDecimal;
import java.util.Map;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.applebay.applebay_backend.entity.Payment;
import com.applebay.applebay_backend.repository.BatchRepository;
import com.applebay.applebay_backend.repository.CourseRepository;
import com.applebay.applebay_backend.repository.EnrollmentRepository;
import com.applebay.applebay_backend.repository.PaymentRepository;
import com.applebay.applebay_backend.repository.StudentRepository;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final BatchRepository batchRepository;
    private final EnrollmentRepository enrollmentRepository;
    private final PaymentRepository paymentRepository;

    public DashboardController(
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            BatchRepository batchRepository,
            EnrollmentRepository enrollmentRepository,
            PaymentRepository paymentRepository) {

        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.batchRepository = batchRepository;
        this.enrollmentRepository = enrollmentRepository;
        this.paymentRepository = paymentRepository;
    }

    @GetMapping
    public Map<String, Object> getDashboard() {

        long totalStudents = studentRepository.count();

        long totalCourses = courseRepository.count();

        long activeCourses = courseRepository.findAll()
                .stream()
                .filter(course -> Boolean.TRUE.equals(
                        course.getIsActive()))
                .count();

        long totalBatches = batchRepository.count();

        long totalEnrollments = enrollmentRepository.count();

        BigDecimal totalPayments = paymentRepository.findAll()
                .stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return Map.of(
                "totalStudents", totalStudents,
                "totalCourses", totalCourses,
                "activeCourses", activeCourses,
                "totalBatches", totalBatches,
                "totalEnrollments", totalEnrollments,
                "totalPayments", totalPayments
        );
    }
}

