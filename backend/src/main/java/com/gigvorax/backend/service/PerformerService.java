package com.gigvorax.backend.service;

import com.gigvorax.backend.dto.PerformerResponse;
import com.gigvorax.backend.entity.PerformerProfile;
import com.gigvorax.backend.exception.ResourceNotFoundException;
import com.gigvorax.backend.repository.PerformerProfileRepository;
import com.gigvorax.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PerformerService {

    private final PerformerProfileRepository performerProfileRepository;
    private final ReviewRepository reviewRepository;

    public List<PerformerResponse> search(String category, String location) {
        List<PerformerProfile> results;
        if (category != null && !category.isBlank()) {
            results = performerProfileRepository.findByCategoryIgnoreCase(category);
        } else if (location != null && !location.isBlank()) {
            results = performerProfileRepository.findByLocationContainingIgnoreCase(location);
        } else {
            results = performerProfileRepository.findAll();
        }
        return results.stream().map(this::toResponse).toList();
    }

    @Transactional
    public PerformerResponse getById(Long id) {
        PerformerProfile profile = performerProfileRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Performer not found"));
        profile.setProfileViews(profile.getProfileViews() + 1);
        performerProfileRepository.save(profile);
        return toResponse(profile);
    }

    private PerformerResponse toResponse(PerformerProfile profile) {
        Double avg = reviewRepository.findAverageRatingForPerformer(profile.getId());
        long count = reviewRepository.countByPerformerId(profile.getId());
        return PerformerResponse.from(profile, avg == null ? 0.0 : avg, count);
    }
}
