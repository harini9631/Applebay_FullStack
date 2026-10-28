package com.applebay.applebay_backend.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.applebay.applebay_backend.entity.Attendance;

public interface AttendanceRepository
        extends JpaRepository<Attendance, Long> {

    // Check duplicate attendance
    boolean existsByEnrollmentEnrollmentIdAndAttendanceDate(
            Long enrollmentId,
            LocalDate attendanceDate
    );

    // Find attendance for one enrollment on a date
    Optional<Attendance> findByEnrollmentEnrollmentIdAndAttendanceDate(
            Long enrollmentId,
            LocalDate attendanceDate
    );

    // Get attendance history of an enrollment
    List<Attendance> findByEnrollmentEnrollmentId(
            Long enrollmentId
    );

    // Get attendance records for a specific date
    List<Attendance> findByAttendanceDate(
            LocalDate attendanceDate
    );

    // Count total attendance records
    long countByEnrollmentEnrollmentId(
            Long enrollmentId
    );

    // Count attendance records by status
    long countByEnrollmentEnrollmentIdAndStatus(
            Long enrollmentId,
            String status
    );
}
