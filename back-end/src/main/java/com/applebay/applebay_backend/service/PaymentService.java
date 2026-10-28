package com.applebay.applebay_backend.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.applebay.applebay_backend.entity.Enrollment;
import com.applebay.applebay_backend.entity.Payment;
import com.applebay.applebay_backend.repository.EnrollmentRepository;
import com.applebay.applebay_backend.repository.PaymentRepository;

@Service
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final EnrollmentRepository enrollmentRepository;

    public PaymentService(
            PaymentRepository paymentRepository,
            EnrollmentRepository enrollmentRepository) {

        this.paymentRepository = paymentRepository;
        this.enrollmentRepository = enrollmentRepository;
    }

    // Get all payments
    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    // Get payment by ID
    public Payment getPaymentById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Payment not found"));
    }

    // Get payment history by enrollment
    public List<Payment> getPaymentHistory(Long enrollmentId) {

        if (!enrollmentRepository.existsById(enrollmentId)) {
            throw new NoSuchElementException(
                    "Enrollment not found");
        }

        return paymentRepository
                .findByEnrollmentEnrollmentIdOrderByPaymentDateDesc(
                        enrollmentId);
    }

    // Calculate fee summary
    public Map<String, Object> getFeeSummary(Long enrollmentId) {

        Enrollment enrollment = enrollmentRepository
                .findById(enrollmentId)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Enrollment not found"));

        BigDecimal courseFee =
                enrollment.getCourse().getCourseFee();

        BigDecimal totalPaid =
                paymentRepository.getTotalPaidByEnrollmentId(
                        enrollmentId);

        BigDecimal remainingBalance =
                courseFee.subtract(totalPaid);

        return Map.of(
                "enrollmentId", enrollmentId,
                "courseFee", courseFee,
                "totalPaid", totalPaid,
                "remainingBalance", remainingBalance,
                "fullyPaid",
                remainingBalance.compareTo(BigDecimal.ZERO) <= 0
        );
    }

    // Record a new installment payment
    @Transactional
    public Payment addPayment(Payment request) {

        if (request.getEnrollment() == null
                || request.getEnrollment().getEnrollmentId() == null) {
            throw new IllegalArgumentException(
                    "Enrollment ID is required");
        }

        if (request.getAmount() == null
                || request.getAmount()
                        .compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Payment amount must be greater than zero");
        }

        Long enrollmentId =
                request.getEnrollment().getEnrollmentId();

        Enrollment enrollment = enrollmentRepository
                .findById(enrollmentId)
                .orElseThrow(() ->
                        new NoSuchElementException(
                                "Enrollment not found"));

        BigDecimal courseFee =
                enrollment.getCourse().getCourseFee();

        BigDecimal totalPaid =
                paymentRepository.getTotalPaidByEnrollmentId(
                        enrollmentId);

        BigDecimal remainingBalance =
                courseFee.subtract(totalPaid);

        // Prevent overpayment
        if (request.getAmount()
                .compareTo(remainingBalance) > 0) {
            throw new IllegalArgumentException(
                    "Payment exceeds remaining balance");
        }

        Payment payment = new Payment();
        payment.setEnrollment(enrollment);
        payment.setAmount(request.getAmount());
        payment.setPaymentDate(LocalDate.now());

        // Generate unique receipt number
        String receiptNumber;

        do {
            receiptNumber = "REC-" +
                    UUID.randomUUID()
                            .toString()
                            .replace("-", "")
                            .substring(0, 12)
                            .toUpperCase();
        } while (paymentRepository
                .existsByReceiptNumber(receiptNumber));

        payment.setReceiptNumber(receiptNumber);

        return paymentRepository.save(payment);
    }
}

