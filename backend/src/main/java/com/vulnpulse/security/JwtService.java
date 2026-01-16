package com.vulnpulse.security;

import com.vulnpulse.config.SecurityProperties;
import com.vulnpulse.user.Role;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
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
        return Jwts.parserBuilder()
                .requireIssuer(properties.issuer())
                .setSigningKey(key())
                .build()
                .parseClaimsJws(token)
                .getBody();
    }

    public boolean isRefreshToken(Claims claims) {
        return "refresh".equals(claims.get(CLAIM_TYPE, String.class));
    }

    private String createToken(String subject, Role role, long ttlSeconds, String type) {
        Instant now = Instant.now();
        return Jwts.builder()
                .setIssuer(properties.issuer())
                .setSubject(subject)
                .setIssuedAt(Date.from(now))
                .setExpiration(Date.from(now.plusSeconds(ttlSeconds)))
                .claim(CLAIM_ROLE, role.name())
                .claim(CLAIM_TYPE, type)
                .signWith(key(), SignatureAlgorithm.HS256)
                .compact();
    }

    private SecretKey key() {
        return Keys.hmacShaKeyFor(properties.secret().getBytes(StandardCharsets.UTF_8));
    }
}
