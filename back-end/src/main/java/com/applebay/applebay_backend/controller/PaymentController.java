package com.applebay.applebay_backend.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.applebay.applebay_backend.entity.Payment;
import com.applebay.applebay_backend.service.PaymentService;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:3000")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // Get all payments
    @GetMapping
    public List<Payment> getAllPayments() {
        return paymentService.getAllPayments();
    }

    // Get payment by ID
    @GetMapping("/{id}")
    public Payment getPaymentById(@PathVariable Long id) {
        return paymentService.getPaymentById(id);
    }

    // Get payment history of an enrollment
    @GetMapping("/enrollment/{enrollmentId}")
    public List<Payment> getPaymentHistory(
            @PathVariable Long enrollmentId) {
        return paymentService.getPaymentHistory(enrollmentId);
    }

    // Get fee summary and remaining balance
    @GetMapping("/summary/{enrollmentId}")
    public Map<String, Object> getFeeSummary(
            @PathVariable Long enrollmentId) {
        return paymentService.getFeeSummary(enrollmentId);
    }

    // Record a new installment payment
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Payment addPayment(@RequestBody Payment payment) {
        return paymentService.addPayment(payment);
    }
}
