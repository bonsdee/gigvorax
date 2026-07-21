package com.gigvorax.backend.controller;

import com.gigvorax.backend.dto.ReviewRequest;
import com.gigvorax.backend.entity.Review;
import com.gigvorax.backend.security.UserPrincipal;
import com.gigvorax.backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public Review create(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody ReviewRequest request) {
        return reviewService.createReview(principal.getUser(), request);
    }

    @GetMapping("/performer/{performerId}")
    public List<Review> forPerformer(@PathVariable Long performerId) {
        return reviewService.getReviewsForPerformer(performerId);
    }
}
