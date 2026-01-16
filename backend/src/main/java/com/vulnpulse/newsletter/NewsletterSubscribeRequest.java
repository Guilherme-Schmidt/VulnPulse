package com.vulnpulse.newsletter;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record NewsletterSubscribeRequest(
        @Email @NotBlank String email,
        NewsletterFrequency frequency
) {
}
