package com.vulnpulse.ingestion;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/ingestion")
@RequiredArgsConstructor
public class IngestionAdminController {
    private final IngestionService ingestionService;

    @GetMapping("/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<IngestionStatus> status() {
        return ResponseEntity.ok(ingestionService.status());
    }

    @PostMapping("/run-now")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> runNow() {
        ingestionService.ingestKev();
        ingestionService.ingestNvd();
        return ResponseEntity.accepted().build();
    }
}
