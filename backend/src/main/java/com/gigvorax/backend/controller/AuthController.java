package com.gigvorax.backend.controller;

import com.gigvorax.backend.dto.AuthResponse;
import com.gigvorax.backend.dto.LoginRequest;
import com.gigvorax.backend.dto.SignupRequest;
import com.gigvorax.backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public AuthResponse signup(@Valid @RequestBody SignupRequest request) {
        return authService.signup(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    // Google/Facebook logins are handled by Spring Security's OAuth2 login
    // flow (see SecurityConfig + OAuth2LoginSuccessHandler). The frontend
    // simply redirects the browser to /oauth2/authorization/google or
    // /oauth2/authorization/facebook — no controller method needed here.
}
