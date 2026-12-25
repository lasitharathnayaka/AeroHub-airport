package com.aerohub.modules.boardingpass.dto;

public record BoardingPassDto(
        String pnr,
        String passengerName,
        String flightNumber,
        String originCode,
        String destinationCode,
        String departureDate,
        String departureTime,
        String boardingTime,
        String gateCode,
        String seatNumber,
        String cabinClass,
        String boardingZone,
        String status,
        String qrPayload
) {}
