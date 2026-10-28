package com.applebay.applebay_backend.controller;

import java.util.List;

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

import com.applebay.applebay_backend.entity.Batch;
import com.applebay.applebay_backend.service.BatchService;

@RestController
@RequestMapping("/api/batches")
@CrossOrigin(origins = "http://localhost:3000")
public class BatchController {

    private final BatchService batchService;

    public BatchController(BatchService batchService) {
        this.batchService = batchService;
    }

    // Get all batches
    @GetMapping
    public List<Batch> getAllBatches() {
        return batchService.getAllBatches();
    }

    // Get batch by ID
    @GetMapping("/{id}")
    public Batch getBatchById(@PathVariable Long id) {
        return batchService.getBatchById(id);
    }

    // Add new batch
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Batch addBatch(@RequestBody Batch batch) {
        return batchService.addBatch(batch);
    }

    // Update existing batch
    @PutMapping("/{id}")
    public Batch updateBatch(
            @PathVariable Long id,
            @RequestBody Batch batch) {

        return batchService.updateBatch(id, batch);
    }
}
