package com.gigvorax.backend.controller;

import com.gigvorax.backend.dto.BookingRequest;
import com.gigvorax.backend.dto.BookingResponse;
import com.gigvorax.backend.entity.BookingStatus;
import com.gigvorax.backend.security.UserPrincipal;
import com.gigvorax.backend.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public BookingResponse create(@AuthenticationPrincipal UserPrincipal principal, @Valid @RequestBody BookingRequest request) {
        return bookingService.createBookingRequest(principal.getUser(), request);
    }

    @GetMapping("/mine")
    public List<BookingResponse> myBookings(@AuthenticationPrincipal UserPrincipal principal) {
        return bookingService.getBookingsForClient(principal.getUser().getId());
    }

    @GetMapping("/performer/{performerProfileId}")
    public List<BookingResponse> performerBookings(@PathVariable Long performerProfileId) {
        return bookingService.getBookingsForPerformer(performerProfileId);
    }

    @PatchMapping("/{id}/status")
    public BookingResponse updateStatus(
        @AuthenticationPrincipal UserPrincipal principal,
        @PathVariable Long id,
        @RequestParam BookingStatus status
    ) {
        return bookingService.updateStatus(id, principal.getUser().getId(), status);
    }
}
