package com.gigvorax.backend.service;

import com.gigvorax.backend.dto.BookingRequest;
import com.gigvorax.backend.dto.BookingResponse;
import com.gigvorax.backend.entity.Booking;
import com.gigvorax.backend.entity.BookingStatus;
import com.gigvorax.backend.entity.PerformerProfile;
import com.gigvorax.backend.entity.User;
import com.gigvorax.backend.exception.BadRequestException;
import com.gigvorax.backend.exception.ResourceNotFoundException;
import com.gigvorax.backend.repository.BookingRepository;
import com.gigvorax.backend.repository.PerformerProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final PerformerProfileRepository performerProfileRepository;

    public BookingResponse createBookingRequest(User client, BookingRequest request) {
        PerformerProfile performer = performerProfileRepository.findById(request.getPerformerId())
            .orElseThrow(() -> new ResourceNotFoundException("Performer not found"));

        Booking booking = Booking.builder()
            .client(client)
            .performer(performer)
            .eventType(request.getEventType())
            .eventDate(request.getDate())
            .eventTime(request.getTime())
            .venue(request.getVenue())
            .notes(request.getNotes())
            .status(BookingStatus.PENDING)
            .build();

        return BookingResponse.from(bookingRepository.save(booking));
    }

    public List<BookingResponse> getBookingsForClient(Long clientId) {
        return bookingRepository.findByClientId(clientId).stream().map(BookingResponse::from).toList();
    }

    public List<BookingResponse> getBookingsForPerformer(Long performerProfileId) {
        return bookingRepository.findByPerformerId(performerProfileId).stream().map(BookingResponse::from).toList();
    }

    public BookingResponse updateStatus(Long bookingId, Long performerUserId, BookingStatus newStatus) {
        Booking booking = bookingRepository.findById(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found"));

        if (!booking.getPerformer().getUser().getId().equals(performerUserId)) {
            throw new BadRequestException("You can only update your own bookings");
        }

        booking.setStatus(newStatus);
        return BookingResponse.from(bookingRepository.save(booking));
    }
}
