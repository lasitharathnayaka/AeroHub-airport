package com.aerohub.modules.booking.dto;

import jakarta.validation.constraints.NotBlank;

public final class BookingDtos {

    private BookingDtos() {}

    public record BookingDto(
            Long id,
            String pnr,
            String userEmail,
            String passengerName,
            String lastName,
            String flightNumber,
            String originCode,
            String destinationCode,
            String departureDate,
            String departureTime,
            String gateCode,
            String cabinClass,
            String seatNumber,
            String boardingZone,
            String status,
            int bagCount
    ) {}

    public record CheckInRequest(
            @NotBlank String seatNumber,
            String cabinClass
    ) {}

    public record CreateAndCheckInRequest(
            @NotBlank String flightNumber,
            @NotBlank String passengerName,
            String userEmail,
            @NotBlank String seatNumber,
            String cabinClass
    ) {}
}
