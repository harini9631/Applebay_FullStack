package com.applebay.applebay_backend.repository;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.applebay.applebay_backend.entity.Payment;

public interface PaymentRepository
        extends JpaRepository<Payment, Long> {

    // Check whether receipt number already exists
    boolean existsByReceiptNumber(String receiptNumber);

    // Get payment history of an enrollment
    List<Payment> findByEnrollmentEnrollmentIdOrderByPaymentDateDesc(
            Long enrollmentId
    );

    // Calculate total amount paid for an enrollment
    @Query("""
        SELECT COALESCE(SUM(p.amount), 0)
        FROM Payment p
        WHERE p.enrollment.enrollmentId = :enrollmentId
        """)
    BigDecimal getTotalPaidByEnrollmentId(
            @Param("enrollmentId") Long enrollmentId
    );

    // Count payments made for an enrollment
    long countByEnrollmentEnrollmentId(Long enrollmentId);
}

