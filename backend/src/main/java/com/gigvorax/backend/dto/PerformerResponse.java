package com.gigvorax.backend.dto;

import com.gigvorax.backend.entity.PerformerProfile;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PerformerResponse {
    private Long id;
    private String stageName;
    private String category;
    private String location;
    private String bio;
    private BigDecimal priceFrom;
    private boolean verified;
    private long profileViews;
    private double averageRating;
    private long reviewCount;
    private List<String> tags;

    public static PerformerResponse from(PerformerProfile p, double averageRating, long reviewCount) {
        List<String> tags = p.getTags() == null || p.getTags().isBlank()
            ? List.of()
            : Arrays.asList(p.getTags().split("\\s*,\\s*"));
        return new PerformerResponse(
            p.getId(), p.getStageName(), p.getCategory(), p.getLocation(), p.getBio(),
            p.getPriceFrom(), p.isVerified(), p.getProfileViews(), averageRating, reviewCount, tags
        );
    }
}
