package com.gigvorax.backend.security;

import com.gigvorax.backend.entity.AuthProvider;
import com.gigvorax.backend.entity.Role;
import com.gigvorax.backend.entity.User;
import com.gigvorax.backend.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Map;

/**
 * Fires after Spring Security completes a Google/Facebook OAuth2 login.
 * Finds-or-creates the local User record, mints our own JWT (so the rest of
 * the API stays provider-agnostic), then redirects back to the SPA with the
 * token in the query string — the frontend AuthContext is expected to read
 * it from the callback URL and store it like a normal login response.
 */
@Component
@RequiredArgsConstructor
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    @Value("${gigvorax.frontend-url:http://localhost:5173}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
        throws IOException {

        OAuth2AuthenticationToken oauthToken = (OAuth2AuthenticationToken) authentication;
        OAuth2User oAuth2User = oauthToken.getPrincipal();
        String registrationId = oauthToken.getAuthorizedClientRegistrationId(); // "google" | "facebook"

        Map<String, Object> attributes = oAuth2User.getAttributes();
        String email = (String) attributes.get("email");
        String name = (String) attributes.getOrDefault("name", email);

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User created = User.builder()
                .name(name)
                .email(email)
                .role(Role.CLIENT) // default; user can switch to PERFORMER from their profile
                .provider("google".equalsIgnoreCase(registrationId) ? AuthProvider.GOOGLE : AuthProvider.FACEBOOK)
                .build();
            return userRepository.save(created);
        });

        UserPrincipal principal = new UserPrincipal(user);
        String jwt = jwtService.generateToken(principal, Map.of("role", user.getRole().name()));

        getRedirectStrategy().sendRedirect(request, response, frontendUrl + "/oauth2/callback?token=" + jwt);
    }
}
