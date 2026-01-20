package com.vulnpulse.ingestion;

import java.time.Instant;

public record IngestionStatus(
        Instant kevLastSync,
        Instant nvdLastSync
) {
}
