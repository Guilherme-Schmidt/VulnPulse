package com.vulnpulse.vuln;

import org.springframework.data.jpa.repository.JpaRepository;

public interface VulnMatchRepository extends JpaRepository<VulnMatch, Long> {
    boolean existsByVulnerabilityIdAndWatchItemId(Long vulnerabilityId, Long watchItemId);
}
