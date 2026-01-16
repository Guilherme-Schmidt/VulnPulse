package com.vulnpulse.ingestion;

import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class IngestionScheduler {
    private final IngestionService ingestionService;

    @Scheduled(cron = "0 0 */6 * * *")
    public void runKev() {
        ingestionService.ingestKev();
    }

    @Scheduled(cron = "0 30 */6 * * *")
    public void runNvd() {
        ingestionService.ingestNvd();
    }
}
