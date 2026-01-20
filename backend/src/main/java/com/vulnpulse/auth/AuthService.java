package com.vulnpulse.auth;

import com.vulnpulse.security.JwtService;
import com.vulnpulse.security.UserPrincipal;
import com.vulnpulse.user.Role;
import com.vulnpulse.user.User;
import com.vulnpulse.user.UserRepository;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private static final String REFRESH_COOKIE = "vulnpulse_refresh";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthResponse register(RegisterRequest request, HttpServletResponse response) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new IllegalArgumentException("Email already registered");
        }
        User user = new User();
        user.setEmail(request.email().toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(Role.USER);
        userRepository.save(user);
        return issueTokens(user, response);
    }

    public AuthResponse login(LoginRequest request, HttpServletResponse response) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password())
        );
        UserPrincipal principal = (UserPrincipal) authentication.getPrincipal();
        return issueTokens(principal.getUser(), response);
    }

    public AuthResponse refresh(HttpServletRequest request, HttpServletResponse response) {
        String refreshToken = readRefreshToken(request);
        if (refreshToken == null) {
            throw new IllegalArgumentException("Missing refresh token");
        }
        Claims claims = jwtService.parseToken(refreshToken);
        if (!jwtService.isRefreshToken(claims)) {
            throw new IllegalArgumentException("Invalid refresh token");
        }
        User user = userRepository.findByEmailIgnoreCase(claims.getSubject())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return issueTokens(user, response);
    }

    public void logout(HttpServletResponse response) {
        Cookie cookie = new Cookie(REFRESH_COOKIE, "");
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);
    }

    private AuthResponse issueTokens(User user, HttpServletResponse response) {
        String access = jwtService.createAccessToken(user.getEmail(), user.getRole());
        String refresh = jwtService.createRefreshToken(user.getEmail(), user.getRole());
        Cookie cookie = new Cookie(REFRESH_COOKIE, refresh);
        cookie.setHttpOnly(true);
        cookie.setPath("/");
        cookie.setMaxAge((int) Duration.ofDays(7).toSeconds());
        response.addCookie(cookie);
        return AuthResponse.bearer(access);
    }

    private String readRefreshToken(HttpServletRequest request) {
        if (request.getCookies() == null) {
            return null;
        }
        for (Cookie cookie : request.getCookies()) {
            if (REFRESH_COOKIE.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
