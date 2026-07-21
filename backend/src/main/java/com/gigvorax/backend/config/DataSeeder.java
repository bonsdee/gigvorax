package com.gigvorax.backend.config;

import com.gigvorax.backend.entity.*;
import com.gigvorax.backend.repository.PerformerProfileRepository;
import com.gigvorax.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/**
 * Seeds a handful of sample users/performers on first run so the API has
 * something to return immediately — mirrors the shapes in the frontend's
 * src/api/mockData.js. Only runs when the users table is empty, so it's
 * safe to leave enabled; it won't duplicate data on subsequent restarts.
 * All seeded accounts use the password "password123".
 */
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PerformerProfileRepository performerProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        String password = passwordEncoder.encode("password123");

        User client = userRepository.save(User.builder()
            .name("Andrea Santos")
            .email("client@example.com")
            .password(password)
            .role(Role.CLIENT)
            .provider(AuthProvider.LOCAL)
            .build());

        seedPerformer("Nova Ray", "nova@example.com", password, "DJ", "Manila, PH",
            new BigDecimal("15000"), "Manila-based DJ specializing in high-energy sets for weddings and corporate events.",
            true, "Weddings,Corporate,EDM,House");

        seedPerformer("The Velvet Keys", "velvetkeys@example.com", password, "Band", "Cebu City, PH",
            new BigDecimal("35000"), "6-piece soul & jazz band for weddings and private parties across Visayas.",
            true, "Soul,Jazz,Weddings,Live Band");

        seedPerformer("Lia Moreno", "lia@example.com", password, "Solo Artist", "Quezon City, PH",
            new BigDecimal("8000"), "Singer-songwriter with an acoustic pop repertoire for intimate events.",
            true, "Acoustic,Pop,Birthdays");

        System.out.println("Seeded sample data. Try logging in as client@example.com / password123");
    }

    private void seedPerformer(String stageName, String email, String password, String category, String location,
                                BigDecimal priceFrom, String bio, boolean verified, String tags) {
        User user = userRepository.save(User.builder()
            .name(stageName)
            .email(email)
            .password(password)
            .role(Role.PERFORMER)
            .provider(AuthProvider.LOCAL)
            .build());

        performerProfileRepository.save(PerformerProfile.builder()
            .user(user)
            .stageName(stageName)
            .category(category)
            .location(location)
            .priceFrom(priceFrom)
            .bio(bio)
            .verified(verified)
            .tags(tags)
            .build());
    }
}
