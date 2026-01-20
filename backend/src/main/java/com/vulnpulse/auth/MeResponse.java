package com.vulnpulse.auth;

import com.vulnpulse.user.Role;

public record MeResponse(
        Long id,
        String email,
        Role role
) {
}
