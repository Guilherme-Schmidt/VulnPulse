package com.vulnpulse.notification;

import com.vulnpulse.notification.email.EmailService;
import com.vulnpulse.newsletter.NewsletterDigestService;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationScheduler {
    private final NotificationRepository notificationRepository;
    private final EmailService emailService;
    private final NewsletterDigestService newsletterDigestService;

    @Scheduled(fixedDelayString = "PT5M")
    public void processNotifications() {
        for (Notification notification : notificationRepository.findTop50ByStatusOrderByCreatedAtAsc(NotificationStatus.PENDING)) {
            try {
                String subject = "VulnPulse alert: " + notification.getVulnerability().getCanonicalId();
                String body = notification.getVulnerability().getSummary();
                emailService.send(notification.getUser().getEmail(), subject, body);
                notification.setStatus(NotificationStatus.SENT);
                notification.setSentAt(Instant.now());
                notificationRepository.save(notification);
            } catch (Exception ex) {
                log.warn("Failed to send notification", ex);
                notification.setStatus(NotificationStatus.FAILED);
                notification.setError(ex.getMessage());
                notificationRepository.save(notification);
            }
        }
    }

    @Scheduled(cron = "0 0 9 * * MON")
    public void sendWeeklyDigest() {
        newsletterDigestService.sendWeeklyDigest();
    }
}
