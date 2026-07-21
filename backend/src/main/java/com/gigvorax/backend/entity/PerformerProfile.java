package com.gigvorax.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "performer_profiles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PerformerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private String stageName;

    // e.g. "DJ", "Band", "Solo Artist", "String Quartet"
    @Column(nullable = false)
    private String category;

    private String location;

    @Column(length = 2000)
    private String bio;

    @Column(precision = 10, scale = 2)
    private BigDecimal priceFrom;

    @Column(nullable = false)
    @Builder.Default
    private boolean verified = false;

    @Column(nullable = false)
    @Builder.Default
    private long profileViews = 0L;

    @Column(nullable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    // Comma-separated tags for the MVP (e.g. "Weddings,Corporate,EDM").
    // Move to a join table once tag-based search needs to scale.
    @Column(length = 500)
    private String tags;
}
