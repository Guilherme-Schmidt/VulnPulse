package com.vulnpulse.ingestion;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vulnpulse.notification.Notification;
import com.vulnpulse.notification.NotificationRepository;
import com.vulnpulse.notification.NotificationStatus;
import com.vulnpulse.vuln.VulnMatch;
import com.vulnpulse.vuln.VulnMatchRepository;
import com.vulnpulse.vuln.Vulnerability;
import com.vulnpulse.vuln.VulnerabilityRepository;
import com.vulnpulse.watchlist.WatchItem;
import com.vulnpulse.watchlist.WatchItemRepository;
import com.vulnpulse.watchlist.WatchType;
import java.io.IOException;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@RequiredArgsConstructor
@Slf4j
public class IngestionService {
    private static final String JOB_KEV = "kev";
    private static final String JOB_NVD = "nvd";

    private final IngestionStateRepository stateRepository;
    private final VulnerabilityRepository vulnerabilityRepository;
    private final WatchItemRepository watchItemRepository;
    private final VulnMatchRepository vulnMatchRepository;
    private final NotificationRepository notificationRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ingestion.kev.url}")
    private String kevUrl;

    @Value("${ingestion.nvd.base-url}")
    private String nvdBaseUrl;

    @Value("${ingestion.nvd.window-hours}")
    private long nvdWindowHours;

    public void ingestKev() {
        log.info("Starting KEV ingestion");
        try {
            String body = restTemplate.getForObject(kevUrl, String.class);
            JsonNode root = body == null ? null : objectMapper.readTree(body);
            if (root == null || root.get("vulnerabilities") == null) {
                return;
            }
            for (JsonNode node : root.get("vulnerabilities")) {
                String cve = node.path("cveID").asText();
                if (cve == null || cve.isBlank()) {
                    continue;
                }
                Vulnerability vuln = vulnerabilityRepository.findByCanonicalId(cve)
                        .orElseGet(Vulnerability::new);
                vuln.setCanonicalId(cve);
                vuln.setTitle(node.path("vulnerabilityName").asText("KEV entry"));
                vuln.setSummary(node.path("shortDescription").asText(""));
                vuln.setKev(true);
                vuln.setModifiedAt(parseInstant(node.path("dateAdded").asText()));
                vuln.setPublishedAt(parseInstant(node.path("publishedDate").asText()));
                vuln.setSourceFlags("KEV");
                vulnerabilityRepository.save(vuln);
                matchWatchItems(vuln);
            }
            updateState(JOB_KEV);
        } catch (IOException ex) {
            log.warn("Failed to ingest KEV", ex);
        }
    }

    public void ingestNvd() {
        log.info("Starting NVD ingestion");
        Instant start = loadState(JOB_NVD).orElse(Instant.now().minusSeconds(nvdWindowHours * 3600));
        String url = nvdBaseUrl + "?lastModStartDate=" + start + "&lastModEndDate=" + Instant.now();
        try {
            JsonNode root = restTemplate.getForObject(url, JsonNode.class);
            if (root == null || root.get("vulnerabilities") == null) {
                return;
            }
            for (JsonNode wrapper : root.get("vulnerabilities")) {
                JsonNode cve = wrapper.path("cve");
                String cveId = cve.path("id").asText();
                if (cveId == null || cveId.isBlank()) {
                    continue;
                }
                Vulnerability vuln = vulnerabilityRepository.findByCanonicalId(cveId)
                        .orElseGet(Vulnerability::new);
                vuln.setCanonicalId(cveId);
                vuln.setTitle(cve.path("id").asText());
                vuln.setSummary(cve.path("descriptions").path(0).path("value").asText(""));
                vuln.setSeverity(cve.path("metrics").path("cvssMetricV31").path(0)
                        .path("cvssData").path("baseSeverity").asText(null));
                if (cve.has("lastModified")) {
                    vuln.setModifiedAt(parseInstant(cve.path("lastModified").asText()));
                }
                if (cve.has("published")) {
                    vuln.setPublishedAt(parseInstant(cve.path("published").asText()));
                }
                vuln.setSourceFlags("NVD");
                vulnerabilityRepository.save(vuln);
                matchWatchItems(vuln);
            }
            updateState(JOB_NVD);
        } catch (Exception ex) {
            log.warn("Failed to ingest NVD", ex);
        }
    }

    public IngestionStatus status() {
        return new IngestionStatus(loadState(JOB_KEV).orElse(null), loadState(JOB_NVD).orElse(null));
    }

    private void matchWatchItems(Vulnerability vulnerability) {
        for (WatchItem item : watchItemRepository.findAll()) {
            if (vulnMatchRepository.existsByVulnerabilityIdAndWatchItemId(vulnerability.getId(), item.getId())) {
                continue;
            }
            boolean matched = false;
            String matchedFields = null;
            if (item.getType() == WatchType.CPE_PRODUCT) {
                String vendor = normalize(item.getVendor());
                String product = normalize(item.getProduct());
                String haystack = normalize(vulnerability.getSummary() + " " + vulnerability.getTitle());
                matched = haystack.contains(vendor) && haystack.contains(product);
                matchedFields = "summary/title";
            } else if (item.getType() == WatchType.OSS_PACKAGE) {
                String pkg = normalize(item.getPackageName());
                String haystack = normalize(vulnerability.getSummary() + " " + vulnerability.getTitle());
                matched = haystack.contains(pkg);
                matchedFields = "summary/title";
            }
            if (matched) {
                VulnMatch match = new VulnMatch();
                match.setVulnerability(vulnerability);
                match.setWatchItem(item);
                match.setMatchConfidence(70);
                match.setMatchedFields(matchedFields);
                vulnMatchRepository.save(match);

                Notification notification = new Notification();
                notification.setUser(item.getUser());
                notification.setVulnerability(vulnerability);
                notification.setStatus(NotificationStatus.PENDING);
                notificationRepository.save(notification);
            }
        }
    }

    private Optional<Instant> loadState(String jobName) {
        return stateRepository.findById(jobName).map(IngestionState::getLastSyncedAt);
    }

    private void updateState(String jobName) {
        IngestionState state = stateRepository.findById(jobName).orElseGet(() -> {
            IngestionState created = new IngestionState();
            created.setJobName(jobName);
            return created;
        });
        state.setLastSyncedAt(Instant.now());
        stateRepository.save(state);
    }

    private Instant parseInstant(String value) {
        try {
            return Instant.parse(value);
        } catch (Exception ex) {
            return null;
        }
    }

    private String normalize(String value) {
        return value == null ? "" : value.toLowerCase(Locale.ROOT);
    }
}
