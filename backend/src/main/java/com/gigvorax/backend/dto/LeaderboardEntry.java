package com.gigvorax.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LeaderboardEntry {
    private Long performerId;
    private String stageName;
    private String category;
    private double averageRating;
    private long reviewCount;
    private long profileViews;
}
