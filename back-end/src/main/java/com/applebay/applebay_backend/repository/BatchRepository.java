package com.applebay.applebay_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.applebay.applebay_backend.entity.Batch;

public interface BatchRepository extends JpaRepository<Batch, Long> {

    boolean existsByBatchCode(String batchCode);

}

