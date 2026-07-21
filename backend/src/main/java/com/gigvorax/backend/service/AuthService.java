package com.gigvorax.backend.service;

import com.gigvorax.backend.dto.AuthResponse;
import com.gigvorax.backend.dto.LoginRequest;
import com.gigvorax.backend.dto.SignupRequest;
import com.gigvorax.backend.dto.UserResponse;
import com.gigvorax.backend.entity.AuthProvider;
import com.gigvorax.backend.entity.User;
import com.gigvorax.backend.exception.BadRequestException;
import com.gigvorax.backend.repository.UserRepository;
import com.gigvorax.backend.security.JwtService;
import com.gigvorax.backend.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthResponse signup(SignupRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("An account with this email already exists");
        }

        User user = User.builder()
            .name(request.getName())
            .email(request.getEmail())
            .password(passwordEncoder.encode(request.getPassword()))
            .role(request.getRole())
            .provider(AuthProvider.LOCAL)
            .build();

        user = userRepository.save(user);

        String token = jwtService.generateToken(new UserPrincipal(user), Map.of("role", user.getRole().name()));
        return new AuthResponse(token, UserResponse.from(user));
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        String token = jwtService.generateToken(new UserPrincipal(user), Map.of("role", user.getRole().name()));
        return new AuthResponse(token, UserResponse.from(user));
    }
}
