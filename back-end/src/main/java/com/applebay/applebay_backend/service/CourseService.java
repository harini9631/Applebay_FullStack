
package com.applebay.applebay_backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.applebay.applebay_backend.entity.Course;
import com.applebay.applebay_backend.repository.CourseRepository;

@Service
public class CourseService {

    private final CourseRepository courseRepository;

    public CourseService(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    // Get all courses
    public List<Course> getAllCourses() {
        return courseRepository.findAll();
    }

    // Get one course by ID
    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() ->
                    new NoSuchElementException("Course not found"));
    }

    // Add a new course
    @Transactional
    public Course addCourse(Course course) {

        if (courseRepository.existsByCourseCode(course.getCourseCode())) {
            throw new IllegalArgumentException(
                "Course code already exists");
        }

        course.setCourseId(null);
        course.setIsActive(true);

        return courseRepository.save(course);
    }

    // Update an existing course
    @Transactional
    public Course updateCourse(Long id, Course details) {

        Course course = getCourseById(id);

        if (!course.getCourseCode().equals(details.getCourseCode())
                && courseRepository.existsByCourseCode(
                        details.getCourseCode())) {

            throw new IllegalArgumentException(
                "Course code already exists");
        }

        course.setCourseCode(details.getCourseCode());
        course.setCourseName(details.getCourseName());
        course.setDurationMonths(details.getDurationMonths());
        course.setCourseFee(details.getCourseFee());

        return courseRepository.save(course);
    }

    // Deactivate a course
    @Transactional
    public Course deactivateCourse(Long id) {

        Course course = getCourseById(id);
        course.setIsActive(false);

        return courseRepository.save(course);
    }
}

