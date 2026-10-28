package com.applebay.applebay_backend.controller;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.applebay.applebay_backend.entity.Attendance;
import com.applebay.applebay_backend.service.AttendanceService;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:3000")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    // Get all attendance records
    @GetMapping
    public List<Attendance> getAllAttendance() {
        return attendanceService.getAllAttendance();
    }

    // Get attendance by ID
    @GetMapping("/{id}")
    public Attendance getAttendanceById(@PathVariable Long id) {
        return attendanceService.getAttendanceById(id);
    }

    // Get attendance by enrollment
    @GetMapping("/enrollment/{enrollmentId}")
    public List<Attendance> getByEnrollment(
            @PathVariable Long enrollmentId) {
        return attendanceService.getAttendanceByEnrollment(enrollmentId);
    }

    // Get attendance by date
    @GetMapping("/date/{date}")
    public List<Attendance> getByDate(
            @PathVariable LocalDate date) {
        return attendanceService.getAttendanceByDate(date);
    }

    // Mark single attendance
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Attendance markAttendance(
            @RequestBody Attendance attendance) {
        return attendanceService.markAttendance(attendance);
    }

    // Mark bulk attendance
    @PostMapping("/bulk")
    @ResponseStatus(HttpStatus.CREATED)
    public List<Attendance> markBulkAttendance(
            @RequestBody List<Attendance> attendanceList) {
        return attendanceService.markBulkAttendance(attendanceList);
    }

    // Update attendance status
    @PutMapping("/{id}")
    public Attendance updateAttendance(
            @PathVariable Long id,
            @RequestBody Map<String, String> request) {
        return attendanceService.updateAttendance(
                id, request.get("status"));
    }

    // Get 80% attendance eligibility
    @GetMapping("/eligibility/{enrollmentId}")
    public Map<String, Object> getEligibility(
            @PathVariable Long enrollmentId) {
        return attendanceService.getEligibility(enrollmentId);
    }
}
