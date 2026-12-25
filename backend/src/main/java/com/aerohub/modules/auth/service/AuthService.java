package com.aerohub.modules.auth.service;

import com.aerohub.modules.auth.dto.AuthDtos.AuthResponse;
import com.aerohub.modules.auth.dto.AuthDtos.LoginRequest;
import com.aerohub.modules.auth.dto.AuthDtos.RegisterRequest;
import com.aerohub.modules.auth.dto.AuthDtos.UserProfileDto;
import com.aerohub.modules.auth.entity.User;
import com.aerohub.modules.auth.repository.UserRepository;
import com.aerohub.security.JwtTokenProvider;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String googleClientId;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtTokenProvider tokenProvider,
            ObjectMapper objectMapper,
            @Value("${aerohub.security.google.client-id:}") String googleClientId
    ) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.objectMapper = objectMapper;
        this.googleClientId = googleClientId != null ? googleClientId.trim() : "";
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String cleanEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(cleanEmail)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        User user = new User(
                cleanEmail,
                passwordEncoder.encode(req.password()),
                req.fullName().trim(),
                "PASSENGER"
        );
        User saved = userRepository.save(user);
        return buildAuthResponse(saved);
    }

    @Transactional
    public AuthResponse loginWithGoogle(String idToken) {
        try {
            String url = "https://oauth2.googleapis.com/tokeninfo?id_token="
                    + URLEncoder.encode(idToken.trim(), StandardCharsets.UTF_8);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(10))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                throw new BadCredentialsException("Invalid or expired Google ID token");
            }

            JsonNode payload = objectMapper.readTree(response.body());
            String email = payload.path("email").asText("").trim().toLowerCase();
            boolean emailVerified = "true".equalsIgnoreCase(payload.path("email_verified").asText(""));
            String aud = payload.path("aud").asText("");
            String name = payload.path("name").asText("").trim();

            if (email.isBlank() || !emailVerified) {
                throw new BadCredentialsException("Google account email is not verified");
            }
            if (!googleClientId.isEmpty() && !googleClientId.equals(aud)) {
                throw new BadCredentialsException("Google token audience mismatch");
            }

            User user = userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
                String displayName = name.isBlank() ? email.substring(0, email.indexOf('@')) : name;
                User created = new User(
                        email,
                        passwordEncoder.encode("GOOGLE_OAUTH_" + UUID.randomUUID()),
                        displayName,
                        "PASSENGER"
                );
                return userRepository.save(created);
            });

            return buildAuthResponse(user);
        } catch (BadCredentialsException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new IllegalArgumentException("Google sign-in verification failed: " + ex.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public UserProfileDto getProfile(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BadCredentialsException("Account not found"));
        return toProfileDto(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String token = tokenProvider.generateToken(user.getEmail(), user.getRole(), user.getFullName());
        return new AuthResponse(token, "Bearer", toProfileDto(user));
    }

    public static UserProfileDto toProfileDto(User user) {
        String route = switch (user.getRole()) {
            case "ADMIN" -> "/admin";
            case "AIRLINE_STAFF", "GATE_AGENT", "OPS_LEAD" -> "/staff";
            default -> "/trips";
        };
        return new UserProfileDto(user.getId(), user.getEmail(), user.getFullName(), user.getRole(), route);
    }
}
