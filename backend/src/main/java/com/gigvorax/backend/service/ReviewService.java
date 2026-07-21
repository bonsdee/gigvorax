package com.gigvorax.backend.service;

import com.gigvorax.backend.dto.ReviewRequest;
import com.gigvorax.backend.entity.Booking;
import com.gigvorax.backend.entity.BookingStatus;
import com.gigvorax.backend.entity.Review;
import com.gigvorax.backend.entity.User;
import com.gigvorax.backend.exception.BadRequestException;
import com.gigvorax.backend.exception.ResourceNotFoundException;
import com.gigvorax.backend.repository.BookingRepository;
import com.gigvorax.backend.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;

    public Review createReview(User client, ReviewRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getClient().getId().equals(client.getId())) {
            throw new BadRequestException("You can only review your own bookings");
        }
        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new BadRequestException("You can only review completed bookings");
        }

        Review review = Review.builder()
            .booking(booking)
            .performer(booking.getPerformer())
            .client(client)
            .rating(request.getRating())
            .text(request.getText())
            .build();

        return reviewRepository.save(review);
    }

    public List<Review> getReviewsForPerformer(Long performerId) {
        return reviewRepository.findByPerformerIdOrderByCreatedAtDesc(performerId);
    }
}
