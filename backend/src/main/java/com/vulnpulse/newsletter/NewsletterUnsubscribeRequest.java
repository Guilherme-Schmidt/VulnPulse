package com.vulnpulse.newsletter;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record NewsletterUnsubscribeRequest(
        @Email @NotBlank String email
) {
}
