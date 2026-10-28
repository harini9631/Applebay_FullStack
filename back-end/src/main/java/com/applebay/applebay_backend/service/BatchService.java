package com.applebay.applebay_backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.applebay.applebay_backend.entity.Batch;
import com.applebay.applebay_backend.entity.Course;
import com.applebay.applebay_backend.repository.BatchRepository;
import com.applebay.applebay_backend.repository.CourseRepository;

@Service
public class BatchService {

    private final BatchRepository batchRepository;
    private final CourseRepository courseRepository;

    public BatchService(
            BatchRepository batchRepository,
            CourseRepository courseRepository) {

        this.batchRepository = batchRepository;
        this.courseRepository = courseRepository;
    }

    // Get all batches
    public List<Batch> getAllBatches() {
        return batchRepository.findAll();
    }

    // Get batch by ID
    public Batch getBatchById(Long id) {
        return batchRepository.findById(id)
                .orElseThrow(() ->
                    new NoSuchElementException("Batch not found"));
    }

    // Create new batch
    @Transactional
    public Batch addBatch(Batch batch) {

        if (batch.getBatchCode() == null
                || batch.getBatchCode().isBlank()) {
            throw new IllegalArgumentException(
                "Batch code is required");
        }

        if (batchRepository.existsByBatchCode(
                batch.getBatchCode())) {
            throw new IllegalArgumentException(
                "Batch code already exists");
        }

        if (batch.getCourse() == null
                || batch.getCourse().getCourseId() == null) {
            throw new IllegalArgumentException(
                "Course ID is required");
        }

        Course course = courseRepository.findById(
                batch.getCourse().getCourseId())
                .orElseThrow(() ->
                    new NoSuchElementException("Course not found"));

        if (!Boolean.TRUE.equals(course.getIsActive())) {
            throw new IllegalArgumentException(
                "Cannot create batch for inactive course");
        }

        if (batch.getStartDate() == null
                || batch.getEndDate() == null
                || batch.getEndDate().isBefore(batch.getStartDate())) {
            throw new IllegalArgumentException(
                "Invalid batch start or end date");
        }

        batch.setBatchId(null);
        batch.setCourse(course);

        return batchRepository.save(batch);
    }

    // Update batch
    @Transactional
    public Batch updateBatch(Long id, Batch details) {

        Batch batch = getBatchById(id);

        if (details.getBatchCode() == null
                || details.getBatchCode().isBlank()) {
            throw new IllegalArgumentException(
                "Batch code is required");
        }

        if (!batch.getBatchCode().equals(details.getBatchCode())
                && batchRepository.existsByBatchCode(
                        details.getBatchCode())) {
            throw new IllegalArgumentException(
                "Batch code already exists");
        }

        if (details.getCourse() == null
                || details.getCourse().getCourseId() == null) {
            throw new IllegalArgumentException(
                "Course ID is required");
        }

        Course course = courseRepository.findById(
                details.getCourse().getCourseId())
                .orElseThrow(() ->
                    new NoSuchElementException("Course not found"));

        if (details.getStartDate() == null
                || details.getEndDate() == null
                || details.getEndDate().isBefore(details.getStartDate())) {
            throw new IllegalArgumentException(
                "Invalid batch start or end date");
        }

        batch.setBatchCode(details.getBatchCode());
        batch.setCourse(course);
        batch.setStartDate(details.getStartDate());
        batch.setEndDate(details.getEndDate());

        return batchRepository.save(batch);
    }
}
