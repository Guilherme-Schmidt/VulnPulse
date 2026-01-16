package com.vulnpulse.newsletter;

import com.vulnpulse.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/newsletter")
@RequiredArgsConstructor
public class NewsletterController {
    private final NewsletterService service;

    @PostMapping("/subscribe")
    public ResponseEntity<NewsletterSubscription> subscribe(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody NewsletterSubscribeRequest request
    ) {
        return ResponseEntity.ok(service.subscribe(principal, request));
    }

    @PostMapping("/unsubscribe")
    public ResponseEntity<Void> unsubscribe(@Valid @RequestBody NewsletterUnsubscribeRequest request) {
        service.unsubscribe(request);
        return ResponseEntity.noContent().build();
    }
}
