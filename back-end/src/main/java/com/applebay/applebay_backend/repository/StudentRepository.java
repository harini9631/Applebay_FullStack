package com.applebay.applebay_backend.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.applebay.applebay_backend.entity.Student;

public interface StudentRepository
        extends JpaRepository<Student, Long> {

    boolean existsByNicNo(String nicNo);

    boolean existsByEmail(String email);

    // Detect duplicate NIC even if old data contains
    // leading or trailing spaces and tab characters
    @Query(value = """
        SELECT EXISTS (
            SELECT 1
            FROM students s
            WHERE BTRIM(s.nic_no, E' \\t\\n\\r')
                  = :nicNo
        )
        """, nativeQuery = true)
    boolean existsByNormalizedNicNo(
            @Param("nicNo") String nicNo
    );

    @Query("""
        SELECT s FROM Student s
        WHERE
        LOWER(s.firstName) LIKE LOWER(CONCAT('%', :keyword, '%'))
        OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :keyword, '%'))
        OR LOWER(s.studentNumber) LIKE LOWER(CONCAT('%', :keyword, '%'))
        OR LOWER(s.nicNo) LIKE LOWER(CONCAT('%', :keyword, '%'))
        OR LOWER(s.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
        """)
    Page<Student> searchStudents(
            @Param("keyword") String keyword,
            Pageable pageable
    );
}
