package com.applebay.applebay_backend.service;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.applebay.applebay_backend.dto.StudentRegistrationRequest;
import com.applebay.applebay_backend.entity.Student;
import com.applebay.applebay_backend.repository.StudentRepository;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    // Get all registered students
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // Register a new student
    @Transactional
    public Student registerStudent(StudentRegistrationRequest request) {

        // Remove extra spaces from NIC and Email
        String nicNo = request.nicNo().trim();
        String email = request.email().trim();

        // Validate NIC
        if (nicNo.isEmpty()) {
            throw new IllegalArgumentException(
                "NIC number is required"
            );
        }

        // Check duplicate NIC including old records
        // with leading or trailing whitespace
        if (studentRepository.existsByNormalizedNicNo(nicNo)) {
            throw new IllegalArgumentException(
                "NIC number already registered"
            );
        }

        // Validate Email
        if (email.isEmpty()) {
            throw new IllegalArgumentException(
                "Email address is required"
            );
        }

        // Check duplicate Email
        if (studentRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                "Email address already registered"
            );
        }

        // Create Student object
        Student student = new Student();

        student.setFirstName(request.firstName().trim());
        student.setLastName(request.lastName().trim());
        student.setNicNo(nicNo);
        student.setEmail(email);
        student.setTpNumber(request.tpNumber().trim());
        student.setAddress(request.address().trim());
        student.setDateOfBirth(request.dateOfBirth());

        // Generate temporary unique student number
        student.setStudentNumber(
            "T" + UUID.randomUUID()
                .toString()
                .replace("-", "")
                .substring(0, 19)
        );

        // Save student to get generated student ID
        Student savedStudent =
            studentRepository.saveAndFlush(student);

        // Generate final student number
        savedStudent.setStudentNumber(
            generateStudentNumber(savedStudent.getStudentId())
        );

        // Save updated student number
        return studentRepository.save(savedStudent);
    }

    // Generate unique student number
    private String generateStudentNumber(Long studentId) {
        return "AB2026-" + String.format("%04d", studentId);
    }

    // Search students with pagination
    public Page<Student> searchStudents(
            String keyword,
            int page,
            int size) {

        // Validate page number
        if (page < 0) {
            throw new IllegalArgumentException(
                "Page number cannot be negative"
            );
        }

        // Validate page size
        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                "Page size must be between 1 and 100"
            );
        }

        // Remove extra spaces from search keyword
        String searchKeyword =
            keyword == null ? "" : keyword.trim();

        // Create pagination request
        PageRequest pageRequest =
            PageRequest.of(page, size);

        // Return matching students
        return studentRepository.searchStudents(
            searchKeyword,
            pageRequest
        );
    }
}
