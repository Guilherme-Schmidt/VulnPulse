package com.vulnpulse.notification.email;

public interface EmailService {
    void send(String to, String subject, String body);
}
