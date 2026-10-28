package com.applebay.applebay_backend.service;

import java.time.LocalDate;
import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.applebay.applebay_backend.entity.Batch;
import com.applebay.applebay_backend.entity.Course;
import com.applebay.applebay_backend.entity.Enrollment;
import com.applebay.applebay_backend.entity.Student;
import com.applebay.applebay_backend.repository.BatchRepository;
import com.applebay.applebay_backend.repository.CourseRepository;
import com.applebay.applebay_backend.repository.EnrollmentRepository;
import com.applebay.applebay_backend.repository.StudentRepository;

@Service
public class EnrollmentService {

    private final EnrollmentRepository enrollmentRepository;
    private final StudentRepository studentRepository;
    private final CourseRepository courseRepository;
    private final BatchRepository batchRepository;

    public EnrollmentService(
            EnrollmentRepository enrollmentRepository,
            StudentRepository studentRepository,
            CourseRepository courseRepository,
            BatchRepository batchRepository) {

        this.enrollmentRepository = enrollmentRepository;
        this.studentRepository = studentRepository;
        this.courseRepository = courseRepository;
        this.batchRepository = batchRepository;
    }

    // Get all enrollments
    public List<Enrollment> getAllEnrollments() {
        return enrollmentRepository.findAll();
    }

    // Get enrollment by ID
    public Enrollment getEnrollmentById(Long id) {
        return enrollmentRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Enrollment not found"));
    }

    // Get enrollments by student
    public List<Enrollment> getEnrollmentsByStudent(Long studentId) {
        return enrollmentRepository.findByStudentStudentId(studentId);
    }

    // Get enrollments by batch
    public List<Enrollment> getEnrollmentsByBatch(Long batchId) {
        return enrollmentRepository.findByBatchBatchId(batchId);
    }

    // Get enrollments by course
    public List<Enrollment> getEnrollmentsByCourse(Long courseId) {
        return enrollmentRepository.findByCourseCourseId(courseId);
    }

    // Register student for a course and batch
    @Transactional
    public Enrollment addEnrollment(Enrollment request) {

        if (request.getStudent() == null
                || request.getStudent().getStudentId() == null) {
            throw new IllegalArgumentException(
                    "Student ID is required");
        }

        if (request.getCourse() == null
                || request.getCourse().getCourseId() == null) {
            throw new IllegalArgumentException(
                    "Course ID is required");
        }

        if (request.getBatch() == null
                || request.getBatch().getBatchId() == null) {
            throw new IllegalArgumentException(
                    "Batch ID is required");
        }

        Long studentId = request.getStudent().getStudentId();
        Long courseId = request.getCourse().getCourseId();
        Long batchId = request.getBatch().getBatchId();

        // Check student exists
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Student not found"));

        // Check course exists
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Course not found"));

        // Check batch exists
        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Batch not found"));

        // Prevent enrollment in inactive courses
        if (!Boolean.TRUE.equals(course.getIsActive())) {
            throw new IllegalArgumentException(
                    "Cannot enroll in inactive course");
        }

        // Verify batch belongs to selected course
        if (!batch.getCourse().getCourseId().equals(courseId)) {
            throw new IllegalArgumentException(
                    "Batch does not belong to selected course");
        }

        // Prevent duplicate student-course enrollment
        if (enrollmentRepository
                .existsByStudentStudentIdAndCourseCourseId(
                        studentId, courseId)) {
            throw new IllegalArgumentException(
                    "Student already enrolled in this course");
        }

        Enrollment enrollment = new Enrollment();

        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setBatch(batch);

        // Set enrollment date automatically
        enrollment.setEnrollmentDate(LocalDate.now());

        return enrollmentRepository.save(enrollment);
    }
}
