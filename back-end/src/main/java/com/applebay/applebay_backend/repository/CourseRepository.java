
package com.applebay.applebay_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.applebay.applebay_backend.entity.Course;

public interface CourseRepository extends JpaRepository<Course, Long> {

    boolean existsByCourseCode(String courseCode);

}

