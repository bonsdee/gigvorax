package com.gigvorax.backend.controller;

import com.gigvorax.backend.dto.LeaderboardEntry;
import com.gigvorax.backend.service.LeaderboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/leaderboard")
@RequiredArgsConstructor
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    @GetMapping("/top-rated")
    public List<LeaderboardEntry> topRated(@RequestParam(defaultValue = "10") int limit) {
        return leaderboardService.topRated(limit);
    }

    @GetMapping("/trending")
    public List<LeaderboardEntry> trending(@RequestParam(defaultValue = "10") int limit) {
        return leaderboardService.trending(limit);
    }
}
