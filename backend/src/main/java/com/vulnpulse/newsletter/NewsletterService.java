package com.vulnpulse.newsletter;

import com.vulnpulse.security.UserPrincipal;
import com.vulnpulse.user.User;
import java.time.Instant;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class NewsletterService {
    private final NewsletterSubscriptionRepository repository;

    public NewsletterSubscription subscribe(UserPrincipal principal, NewsletterSubscribeRequest request) {
        NewsletterSubscription subscription = repository.findByEmailIgnoreCase(request.email())
                .orElseGet(NewsletterSubscription::new);
        subscription.setEmail(request.email().toLowerCase());
        subscription.setFrequency(request.frequency() != null ? request.frequency() : NewsletterFrequency.WEEKLY);
        subscription.setStatus(NewsletterStatus.SUBSCRIBED);
        subscription.setUpdatedAt(Instant.now());
        if (principal != null) {
            User user = principal.getUser();
            subscription.setUser(user);
        }
        return repository.save(subscription);
    }

    public void unsubscribe(NewsletterUnsubscribeRequest request) {
        NewsletterSubscription subscription = repository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new IllegalArgumentException("Subscription not found"));
        subscription.setStatus(NewsletterStatus.UNSUBSCRIBED);
        subscription.setUpdatedAt(Instant.now());
        repository.save(subscription);
    }
}
