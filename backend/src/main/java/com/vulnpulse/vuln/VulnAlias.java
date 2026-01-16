package com.vulnpulse.vuln;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "vuln_aliases")
@Getter
@Setter
@NoArgsConstructor
public class VulnAlias {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "canonical_id", referencedColumnName = "canonical_id")
    private Vulnerability vulnerability;

    @Column(name = "alias_id", nullable = false, unique = true)
    private String aliasId;
}
