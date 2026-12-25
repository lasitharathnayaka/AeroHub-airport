package com.aerohub.modules.booking.service;

import com.aerohub.modules.baggage.service.BaggageService;
import com.aerohub.modules.booking.dto.BookingDtos.BookingDto;
import com.aerohub.modules.booking.dto.BookingDtos.CheckInRequest;
import com.aerohub.modules.booking.dto.BookingDtos.CreateAndCheckInRequest;
import com.aerohub.modules.booking.entity.Booking;
import com.aerohub.modules.booking.entity.FlightSeat;
import com.aerohub.modules.booking.repository.BookingRepository;
import com.aerohub.modules.booking.repository.FlightSeatRepository;
import com.aerohub.modules.flight.entity.Flight;
import com.aerohub.modules.flight.repository.FlightRepository;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

    private static final String PNR_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    private final BookingRepository bookingRepository;
    private final FlightSeatRepository seatRepository;
    private final FlightRepository flightRepository;
    private final BaggageService baggageService;

    public BookingService(
            BookingRepository bookingRepository,
            FlightSeatRepository seatRepository,
            FlightRepository flightRepository,
            BaggageService baggageService
    ) {
        this.bookingRepository = bookingRepository;
        this.seatRepository = seatRepository;
        this.flightRepository = flightRepository;
        this.baggageService = baggageService;
    }

    @Transactional(readOnly = true)
    public BookingDto lookupByPnr(String pnr, String lastName) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new NoSuchElementException("Booking PNR not found: " + pnr));
        if (lastName != null && !lastName.isBlank() && !booking.getLastName().equalsIgnoreCase(lastName.trim())) {
            throw new IllegalArgumentException("Last name does not match booking reference " + pnr);
        }
        return toDto(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getTripsForEmail(String email) {
        String lookupEmail = (email == null || email.isBlank()) ? "elena.vance@aerohub.aero" : email.trim();
        return bookingRepository.findByUserEmailIgnoreCaseOrderByIdDesc(lookupEmail)
                .stream()
                .map(BookingService::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getOccupiedSeats(String flightNumber) {
        String normalized = flightNumber.replace("-", " ").trim();
        return seatRepository.findByFlightNumberIgnoreCaseAndOccupiedTrue(normalized)
                .stream()
                .map(FlightSeat::getSeatCode)
                .toList();
    }

    @Transactional
    public BookingDto checkInAndLockSeat(String pnr, CheckInRequest req) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new NoSuchElementException("Booking PNR not found: " + pnr));

        String seatCode = req.seatNumber().trim().toUpperCase();
        String flightNumber = booking.getFlightNumber();

        // Release old seat if passenger is switching seats
        seatRepository.findByFlightNumberIgnoreCaseAndSeatCodeIgnoreCase(flightNumber, booking.getSeatNumber())
                .ifPresent(oldSeat -> {
                    if (booking.getPnr().equalsIgnoreCase(oldSeat.getBookedPnr())) {
                        oldSeat.setOccupied(false);
                        oldSeat.setBookedPnr(null);
                        seatRepository.save(oldSeat);
                    }
                });

        // Optimistic @Version seat lock check
        FlightSeat targetSeat = seatRepository
                .findByFlightNumberIgnoreCaseAndSeatCodeIgnoreCase(flightNumber, seatCode)
                .orElseGet(() -> new FlightSeat(flightNumber, seatCode, false, null));

        if (targetSeat.isOccupied() && !booking.getPnr().equalsIgnoreCase(targetSeat.getBookedPnr())) {
            throw new IllegalArgumentException("Seat " + seatCode + " is already occupied on " + flightNumber);
        }

        targetSeat.setOccupied(true);
        targetSeat.setBookedPnr(booking.getPnr());
        seatRepository.saveAndFlush(targetSeat);

        booking.setSeatNumber(seatCode);
        if (req.cabinClass() != null && !req.cabinClass().isBlank()) {
            booking.setCabinClass(req.cabinClass().trim());
        }
        booking.setStatus("CHECKED IN");
        Booking saved = bookingRepository.save(booking);
        return toDto(saved);
    }

    @Transactional
    public BookingDto bookAndCheckIn(CreateAndCheckInRequest req, String authenticatedEmail) {
        String normalizedFlight = req.flightNumber().replace("-", " ").trim();
        Flight flight = flightRepository.findByFlightNumberIgnoreCase(normalizedFlight)
                .orElseThrow(() -> new NoSuchElementException("Flight not found: " + req.flightNumber()));

        String seatCode = req.seatNumber().trim().toUpperCase();
        FlightSeat targetSeat = seatRepository
                .findByFlightNumberIgnoreCaseAndSeatCodeIgnoreCase(flight.getFlightNumber(), seatCode)
                .orElseGet(() -> new FlightSeat(flight.getFlightNumber(), seatCode, false, null));

        if (targetSeat.isOccupied()) {
            throw new IllegalArgumentException("Seat " + seatCode + " is already occupied on " + flight.getFlightNumber());
        }

        String pnr = generateUniquePnr();
        targetSeat.setOccupied(true);
        targetSeat.setBookedPnr(pnr);
        seatRepository.saveAndFlush(targetSeat);

        String fullName = req.passengerName().trim();
        String[] parts = fullName.split("\\s+");
        String lastName = parts.length > 1 ? parts[parts.length - 1] : fullName;
        String email = (authenticatedEmail != null && !authenticatedEmail.isBlank())
                ? authenticatedEmail
                : (req.userEmail() != null ? req.userEmail().trim().toLowerCase() : null);

        String cabin = (req.cabinClass() != null && !req.cabinClass().isBlank()) ? req.cabinClass().trim() : "Economy";
        String zone = "Business".equalsIgnoreCase(cabin) ? "Zone 1" : "Premium".equalsIgnoreCase(cabin) ? "Zone 2" : "Zone 3";

        String[] routeParts = flight.getRouteCode().split("→");
        String originCode = routeParts.length >= 1 ? routeParts[0].trim() : "ZRH";
        String destCode = routeParts.length >= 2 ? routeParts[1].trim() : "JFK";

        Booking booking = new Booking();
        booking.setPnr(pnr);
        booking.setUserEmail(email);
        booking.setPassengerName(fullName);
        booking.setLastName(lastName);
        booking.setFlightNumber(flight.getFlightNumber());
        booking.setOriginCode(originCode.length() > 8 ? originCode.substring(0, 8) : originCode);
        booking.setDestinationCode(destCode.length() > 8 ? destCode.substring(0, 8) : destCode);
        booking.setDepartureDate(LocalDate.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy")));
        booking.setDepartureTime(flight.getEtdTime());
        booking.setGateCode(flight.getGateCode());
        booking.setCabinClass(cabin);
        booking.setSeatNumber(seatCode);
        booking.setBoardingZone(zone);
        booking.setStatus("CHECKED IN");
        booking.setBagCount(1);

        Booking saved = bookingRepository.save(booking);
        baggageService.ensureBagForBooking(saved, flight.getAircraftModel());
        return toDto(saved);
    }

    private String generateUniquePnr() {
        for (int attempt = 0; attempt < 20; attempt++) {
            StringBuilder sb = new StringBuilder("AH");
            for (int i = 0; i < 4; i++) {
                sb.append(PNR_CHARS.charAt(ThreadLocalRandom.current().nextInt(PNR_CHARS.length())));
            }
            String candidate = sb.toString();
            if (bookingRepository.findByPnrIgnoreCase(candidate).isEmpty()) {
                return candidate;
            }
        }
        return "AH" + (System.currentTimeMillis() % 10000);
    }

    public static BookingDto toDto(Booking b) {
        return new BookingDto(
                b.getId(),
                b.getPnr(),
                b.getUserEmail(),
                b.getPassengerName(),
                b.getLastName(),
                b.getFlightNumber(),
                b.getOriginCode(),
                b.getDestinationCode(),
                b.getDepartureDate(),
                b.getDepartureTime(),
                b.getGateCode(),
                b.getCabinClass(),
                b.getSeatNumber(),
                b.getBoardingZone(),
                b.getStatus(),
                b.getBagCount()
        );
    }
}
