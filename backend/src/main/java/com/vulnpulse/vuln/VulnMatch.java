package com.vulnpulse.vuln;

import com.vulnpulse.watchlist.WatchItem;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.Instant;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "vuln_matches")
@Getter
@Setter
@NoArgsConstructor
public class VulnMatch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "vulnerability_id")
    private Vulnerability vulnerability;

    @ManyToOne(optional = false)
    @JoinColumn(name = "watch_item_id")
    private WatchItem watchItem;

    @Column(name = "match_confidence")
    private int matchConfidence;

    @Column(name = "matched_fields")
    private String matchedFields;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
