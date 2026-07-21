package com.gigvorax.backend.dto;

import com.gigvorax.backend.entity.Booking;
import com.gigvorax.backend.entity.BookingStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingResponse {
    private Long id;
    private Long performerId;
    private String performerName;
    private String clientName;
    private String eventType;
    private LocalDate date;
    private LocalTime time;
    private String venue;
    private BigDecimal amount;
    private BookingStatus status;

    public static BookingResponse from(Booking b) {
        return new BookingResponse(
            b.getId(),
            b.getPerformer().getId(),
            b.getPerformer().getStageName(),
            b.getClient().getName(),
            b.getEventType(),
            b.getEventDate(),
            b.getEventTime(),
            b.getVenue(),
            b.getAmount(),
            b.getStatus()
        );
    }
}
