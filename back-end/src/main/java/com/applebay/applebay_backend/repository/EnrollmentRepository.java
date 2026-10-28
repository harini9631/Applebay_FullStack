package com.applebay.applebay_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.applebay.applebay_backend.entity.Enrollment;

public interface EnrollmentRepository
        extends JpaRepository<Enrollment, Long> {

    // Check whether student is already enrolled in a course
    boolean existsByStudentStudentIdAndCourseCourseId(
            Long studentId,
            Long courseId
    );

    // Get all enrollments of a student
    List<Enrollment> findByStudentStudentId(Long studentId);

    // Get all enrollments of a batch
    List<Enrollment> findByBatchBatchId(Long batchId);

    // Get all enrollments of a course
    List<Enrollment> findByCourseCourseId(Long courseId);
}

