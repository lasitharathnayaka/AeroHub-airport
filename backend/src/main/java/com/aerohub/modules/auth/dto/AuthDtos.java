package com.aerohub.modules.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class AuthDtos {

    private AuthDtos() {}

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank String password
    ) {}

    public record GoogleLoginRequest(
            @NotBlank String credential
    ) {}

    public record UserProfileDto(
            Long id,
            String email,
            String fullName,
            String role,
            String targetRoute
    ) {}

    public record AuthResponse(
            String accessToken,
            String tokenType,
            UserProfileDto user
    ) {}
}
