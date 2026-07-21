package com.gigvorax.backend.service;

import com.gigvorax.backend.dto.LeaderboardEntry;
import com.gigvorax.backend.entity.PerformerProfile;
import com.gigvorax.backend.repository.PerformerProfileRepository;
import com.gigvorax.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

/**
 * MVP implementation computes rankings in-memory over all performer
 * profiles. Fine for a launch-scale marketplace; if the performer table
 * grows large, replace with a materialized view / scheduled aggregate
 * table instead of scanning on every request.
 */
@Service
@RequiredArgsConstructor
public class LeaderboardService {

    private final PerformerProfileRepository performerProfileRepository;
    private final ReviewRepository reviewRepository;

    public List<LeaderboardEntry> topRated(int limit) {
        return performerProfileRepository.findAll().stream()
            .map(this::toEntry)
            .filter(e -> e.getReviewCount() > 0)
            .sorted(Comparator.comparingDouble(LeaderboardEntry::getAverageRating).reversed()
                .thenComparing(Comparator.comparingLong(LeaderboardEntry::getReviewCount).reversed()))
            .limit(limit)
            .toList();
    }

    public List<LeaderboardEntry> trending(int limit) {
        return performerProfileRepository.findTop10ByOrderByProfileViewsDesc().stream()
            .map(this::toEntry)
            .limit(limit)
            .toList();
    }

    private LeaderboardEntry toEntry(PerformerProfile p) {
        Double avg = reviewRepository.findAverageRatingForPerformer(p.getId());
        long count = reviewRepository.countByPerformerId(p.getId());
        return new LeaderboardEntry(p.getId(), p.getStageName(), p.getCategory(), avg == null ? 0.0 : avg, count, p.getProfileViews());
    }
}
