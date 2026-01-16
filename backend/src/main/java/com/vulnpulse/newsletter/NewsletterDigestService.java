package com.vulnpulse.newsletter;

import com.vulnpulse.notification.email.EmailService;
import com.vulnpulse.vuln.Vulnerability;
import com.vulnpulse.vuln.VulnerabilityRepository;
import com.vulnpulse.watchlist.WatchItemRepository;
import java.time.Instant;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NewsletterDigestService {
    private final NewsletterSubscriptionRepository subscriptionRepository;
    private final VulnerabilityRepository vulnerabilityRepository;
    private final WatchItemRepository watchItemRepository;
    private final EmailService emailService;

    public void sendWeeklyDigest() {
        List<Vulnerability> topKev = vulnerabilityRepository.findAll(
                PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "modifiedAt"))
        ).getContent().stream().filter(Vulnerability::isKev).toList();

        List<Vulnerability> topSeverity = vulnerabilityRepository.findAll(
                PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "cvssScore"))
        ).getContent();

        for (NewsletterSubscription subscription : subscriptionRepository.findAllByStatus(NewsletterStatus.SUBSCRIBED)) {
            StringBuilder body = new StringBuilder();
            body.append("VulnPulse Weekly Digest\n\n");
            body.append("Top KEV\n");
            body.append(formatVulns(topKev));
            body.append("\nTop Severity\n");
            body.append(formatVulns(topSeverity));

            if (subscription.getUser() != null) {
                String watchlist = watchItemRepository.findAllByUserId(subscription.getUser().getId()).stream()
                        .map(item -> "- " + item.getType() + ": " + item.getVendor() + " " + item.getProduct() + " " + item.getPackageName())
                        .collect(Collectors.joining("\n"));
                body.append("\nYour Watchlist\n").append(watchlist).append("\n");
            }

            emailService.send(subscription.getEmail(), "VulnPulse Weekly Digest", body.toString());
            subscription.setLastSentAt(Instant.now());
            subscriptionRepository.save(subscription);
        }
    }

    private String formatVulns(List<Vulnerability> vulns) {
        if (vulns.isEmpty()) {
            return "(none)\n";
        }
        return vulns.stream()
                .map(vuln -> "- " + vuln.getCanonicalId() + ": " + vuln.getTitle())
                .collect(Collectors.joining("\n")) + "\n";
    }
}
