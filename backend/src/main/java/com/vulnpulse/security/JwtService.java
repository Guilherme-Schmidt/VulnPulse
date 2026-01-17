package com.vulnpulse.security;

import com.vulnpulse.config.SecurityProperties;
import com.vulnpulse.user.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import javax.crypto.SecretKey;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class JwtService {
    private static final String CLAIM_ROLE = "role";
    private static final String CLAIM_TYPE = "type";

    private final SecurityProperties properties;

    public String createAccessToken(String subject, Role role) {
        return createToken(subject, role, properties.accessTokenTtl().toSeconds(), "access");
    }

    public String createRefreshToken(String subject, Role role) {
        return createToken(subject, role, properties.refreshTokenTtl().toSeconds(), "refresh");
    }

    public Claims parseToken(String token) {
        // JJWT 0.12.x: parserBuilder() -> parser(), setSigningKey() -> verifyWith()
        return Jwts.parser()
                .requireIssuer(properties.issuer())
                .verifyWith(key())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean isRefreshToken(Claims claims) {
        return "refresh".equals(claims.get(CLAIM_TYPE, String.class));
    }

    private String createToken(String subject, Role role, long ttlSeconds, String type) {
        Instant now = Instant.now();
        return Jwts.builder()
                .issuer(properties.issuer()) // 0.12.x: setIssuer -> issuer
                .subject(subject)            // 0.12.x: setSubject -> subject
                .issuedAt(Date.from(now))    // 0.12.x: setIssuedAt -> issuedAt
                .expiration(Date.from(now.plusSeconds(ttlSeconds))) // setExpiration -> expiration
                .claim(CLAIM_ROLE, role.name())
                .claim(CLAIM_TYPE, type)
                .signWith(key()) // 0.12.x: alg é inferido para SecretKey HMAC
                .compact();
    }

    private SecretKey key() {
        // Para HS256, garanta secret com tamanho suficiente (>= 32 bytes ideal)
        return Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
    }
}
