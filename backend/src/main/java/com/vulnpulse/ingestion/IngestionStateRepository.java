package com.vulnpulse.ingestion;

import org.springframework.data.jpa.repository.JpaRepository;

public interface IngestionStateRepository extends JpaRepository<IngestionState, String> {
}
