package com.aerohub.modules.booking.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.booking.dto.BookingDtos.BookingDto;
import com.aerohub.modules.booking.dto.BookingDtos.CheckInRequest;
import com.aerohub.modules.booking.dto.BookingDtos.CreateAndCheckInRequest;
import com.aerohub.modules.booking.service.BookingService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/lookup")
    public ApiResponse<BookingDto> lookup(
            @RequestParam String pnr,
            @RequestParam(required = false) String lastName
    ) {
        return ApiResponse.ok(bookingService.lookupByPnr(pnr, lastName));
    }

    @GetMapping("/my-trips")
    public ApiResponse<List<BookingDto>> myTrips(
            @RequestParam(required = false) String email,
            Principal principal
    ) {
        String targetEmail = (principal != null) ? principal.getName() : email;
        return ApiResponse.ok(bookingService.getTripsForEmail(targetEmail));
    }

    @GetMapping("/occupied-seats")
    public ApiResponse<List<String>> getOccupiedSeats(@RequestParam String flightNumber) {
        return ApiResponse.ok(bookingService.getOccupiedSeats(flightNumber));
    }

    @PostMapping
    public ApiResponse<BookingDto> bookAndCheckIn(
            @Valid @RequestBody CreateAndCheckInRequest request,
            Principal principal
    ) {
        String authEmail = principal != null ? principal.getName() : null;
        return ApiResponse.ok("Flight booked & seat locked", bookingService.bookAndCheckIn(request, authEmail));
    }

    @PostMapping("/{pnr}/checkin")
    public ApiResponse<BookingDto> checkIn(
            @PathVariable String pnr,
            @Valid @RequestBody CheckInRequest request
    ) {
        return ApiResponse.ok("Check-in confirmed & seat locked", bookingService.checkInAndLockSeat(pnr, request));
    }
}
