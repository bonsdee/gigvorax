package com.gigvorax.backend.controller;

import com.gigvorax.backend.dto.PerformerResponse;
import com.gigvorax.backend.service.PerformerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/performers")
@RequiredArgsConstructor
public class PerformerController {

    private final PerformerService performerService;

    @GetMapping
    public List<PerformerResponse> search(
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String location
    ) {
        return performerService.search(category, location);
    }

    @GetMapping("/{id}")
    public PerformerResponse getById(@PathVariable Long id) {
        return performerService.getById(id);
    }
}
