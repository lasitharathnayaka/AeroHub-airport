package com.aerohub.modules.auth.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.auth.dto.AuthDtos.AuthResponse;
import com.aerohub.modules.auth.dto.AuthDtos.GoogleLoginRequest;
import com.aerohub.modules.auth.dto.AuthDtos.LoginRequest;
import com.aerohub.modules.auth.dto.AuthDtos.RegisterRequest;
import com.aerohub.modules.auth.dto.AuthDtos.UserProfileDto;
import com.aerohub.modules.auth.service.AuthService;
import jakarta.validation.Valid;
import java.security.Principal;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok("Signed in successfully", authService.login(request));
    }

    @PostMapping("/register")
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok("Account created successfully", authService.register(request));
    }

    @PostMapping("/google")
    public ApiResponse<AuthResponse> googleLogin(@Valid @RequestBody GoogleLoginRequest request) {
        return ApiResponse.ok("Signed in with Google", authService.loginWithGoogle(request.credential()));
    }

    @GetMapping("/me")
    public ApiResponse<UserProfileDto> me(Principal principal) {
        if (principal == null) {
            throw new BadCredentialsException("Not authenticated");
        }
        return ApiResponse.ok(authService.getProfile(principal.getName()));
    }
}
