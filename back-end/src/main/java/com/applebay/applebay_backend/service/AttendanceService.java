package com.applebay.applebay_backend.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.applebay.applebay_backend.entity.Attendance;
import com.applebay.applebay_backend.entity.Enrollment;
import com.applebay.applebay_backend.repository.AttendanceRepository;
import com.applebay.applebay_backend.repository.EnrollmentRepository;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EnrollmentRepository enrollmentRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            EnrollmentRepository enrollmentRepository) {
        this.attendanceRepository = attendanceRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    // Get all attendance records
    public List<Attendance> getAllAttendance() {
        return attendanceRepository.findAll();
    }

    // Get attendance by ID
    public Attendance getAttendanceById(Long id) {
        return attendanceRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Attendance record not found"));
    }

    // Get attendance history by enrollment
    public List<Attendance> getAttendanceByEnrollment(Long enrollmentId) {
        return attendanceRepository
                .findByEnrollmentEnrollmentId(enrollmentId);
    }

    // Get attendance by date
    public List<Attendance> getAttendanceByDate(LocalDate date) {
        return attendanceRepository.findByAttendanceDate(date);
    }

    // Validate attendance status
    private String validateStatus(String status) {
        if (status == null) {
            throw new IllegalArgumentException(
                    "Attendance status is required");
        }

        String normalized = status.trim()
                .toLowerCase(Locale.ROOT);

        if (!normalized.equals("present")
                && !normalized.equals("late")
                && !normalized.equals("absent")) {
            throw new IllegalArgumentException(
                    "Status must be present, late, or absent");
        }

        return normalized;
    }

    // Mark one attendance record
    @Transactional
    public Attendance markAttendance(Attendance request) {

        if (request.getEnrollment() == null
                || request.getEnrollment().getEnrollmentId() == null) {
            throw new IllegalArgumentException(
                    "Enrollment ID is required");
        }

        if (request.getAttendanceDate() == null) {
            throw new IllegalArgumentException(
                    "Attendance date is required");
        }

        Long enrollmentId =
                request.getEnrollment().getEnrollmentId();

        Enrollment enrollment = enrollmentRepository
                .findById(enrollmentId)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Enrollment not found"));

        if (attendanceRepository
                .existsByEnrollmentEnrollmentIdAndAttendanceDate(
                        enrollmentId,
                        request.getAttendanceDate())) {
            throw new IllegalArgumentException(
                    "Attendance already marked for this date");
        }

        Attendance attendance = new Attendance();
        attendance.setEnrollment(enrollment);
        attendance.setAttendanceDate(request.getAttendanceDate());
        attendance.setStatus(
                validateStatus(request.getStatus()));

        return attendanceRepository.save(attendance);
    }

    // Mark attendance for multiple students
    @Transactional
    public List<Attendance> markBulkAttendance(
            List<Attendance> requests) {

        if (requests == null || requests.isEmpty()) {
            throw new IllegalArgumentException(
                    "Attendance list cannot be empty");
        }

        return requests.stream()
                .map(this::markAttendance)
                .toList();
    }

    // Edit existing attendance status
    @Transactional
    public Attendance updateAttendance(
            Long attendanceId,
            String status) {

        Attendance attendance =
                getAttendanceById(attendanceId);

        attendance.setStatus(validateStatus(status));

        return attendanceRepository.save(attendance);
    }

    // Calculate attendance eligibility
    public Map<String, Object> getEligibility(Long enrollmentId) {

        if (!enrollmentRepository.existsById(enrollmentId)) {
            throw new NoSuchElementException(
                    "Enrollment not found");
        }

        long total = attendanceRepository
                .countByEnrollmentEnrollmentId(enrollmentId);

        long present = attendanceRepository
                .countByEnrollmentEnrollmentIdAndStatus(
                        enrollmentId, "present");

        long late = attendanceRepository
                .countByEnrollmentEnrollmentIdAndStatus(
                        enrollmentId, "late");

        long absent = attendanceRepository
                .countByEnrollmentEnrollmentIdAndStatus(
                        enrollmentId, "absent");

        double percentage = total == 0
                ? 0.0
                : ((present + late) * 100.0) / total;

        percentage = Math.round(percentage * 100.0) / 100.0;

        boolean eligible = total > 0 && percentage >= 80.0;

        return Map.of(
                "enrollmentId", enrollmentId,
                "totalSessions", total,
                "present", present,
                "late", late,
                "absent", absent,
                "attendancePercentage", percentage,
                "eligible", eligible
        );
    }
}
