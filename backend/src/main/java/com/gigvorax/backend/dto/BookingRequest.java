package com.gigvorax.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class BookingRequest {

    @NotNull
    private Long performerId;

    @NotBlank
    private String eventType;

    @NotNull
    private LocalDate date;

    private LocalTime time;

    private String venue;

    private String notes;
}
