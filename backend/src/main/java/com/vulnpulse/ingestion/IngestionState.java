package com.vulnpulse.ingestion;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "ingestion_state")
@Getter
@Setter
@NoArgsConstructor
public class IngestionState {
    @Id
    @Column(name = "job_name", nullable = false)
    private String jobName;

    @Column(name = "last_synced_at")
    private Instant lastSyncedAt;
}
