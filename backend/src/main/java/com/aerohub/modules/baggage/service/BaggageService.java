package com.aerohub.modules.baggage.service;

import com.aerohub.modules.baggage.dto.BaggageDtos.BaggageTrackDto;
import com.aerohub.modules.baggage.dto.BaggageDtos.CheckpointDto;
import com.aerohub.modules.baggage.dto.BaggageDtos.IssueBagTagRequest;
import com.aerohub.modules.baggage.entity.Baggage;
import com.aerohub.modules.baggage.entity.BaggageCheckpoint;
import com.aerohub.modules.baggage.repository.BaggageRepository;
import com.aerohub.modules.booking.entity.Booking;
import com.aerohub.modules.booking.repository.BookingRepository;
import com.aerohub.modules.flight.entity.Flight;
import com.aerohub.modules.flight.repository.FlightRepository;
import java.math.BigDecimal;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BaggageService {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm 'UTC'");
    private final BaggageRepository baggageRepository;
    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;

    public BaggageService(
            BaggageRepository baggageRepository,
            BookingRepository bookingRepository,
            FlightRepository flightRepository
    ) {
        this.baggageRepository = baggageRepository;
        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
    }

    @Transactional(readOnly = true)
    public BaggageTrackDto trackByTagOrPnr(String query) {
        String q = query.trim();
        Baggage bag = baggageRepository.findByTagNumberIgnoreCase(q)
                .or(() -> baggageRepository.findFirstByPnrIgnoreCase(q))
                .orElseThrow(() -> new NoSuchElementException("Baggage record not found for: " + query));
        return toDto(bag);
    }

    @Transactional
    public List<BaggageTrackDto> getBagsForEmail(String email) {
        if (email == null || email.isBlank()) {
            return List.of();
        }
        List<Booking> bookings = bookingRepository.findByUserEmailIgnoreCaseOrderByIdDesc(email.trim());
        if (bookings.isEmpty()) {
            return List.of();
        }
        List<String> pnrs = new ArrayList<>();
        for (Booking booking : bookings) {
            pnrs.add(booking.getPnr());
            if (baggageRepository.findFirstByPnrIgnoreCase(booking.getPnr()).isEmpty()) {
                String model = flightRepository.findByFlightNumberIgnoreCase(booking.getFlightNumber())
                        .map(Flight::getAircraftModel)
                        .orElse("Airbus A350-900");
                ensureBagForBooking(booking, model);
            }
        }
        return baggageRepository.findByPnrInOrderByIdDesc(pnrs)
                .stream()
                .map(BaggageService::toDto)
                .toList();
    }

    @Transactional
    public Baggage ensureBagForBooking(Booking booking, String aircraftModel) {
        return baggageRepository.findFirstByPnrIgnoreCase(booking.getPnr()).orElseGet(() -> {
            String tag = "BG-" + ThreadLocalRandom.current().nextInt(100000, 999999);
            String carousel = "Carousel " + ThreadLocalRandom.current().nextInt(1, 7);
            BigDecimal weight = BigDecimal.valueOf(18.0 + ThreadLocalRandom.current().nextInt(0, 45) / 10.0);
            String gate = booking.getGateCode() != null ? booking.getGateCode() : "A10";

            Baggage b = new Baggage();
            b.setTagNumber(tag);
            b.setPnr(booking.getPnr());
            b.setPassengerName(booking.getPassengerName());
            b.setFlightNumber(booking.getFlightNumber());
            b.setRouteSummary(booking.getOriginCode() + " → " + booking.getDestinationCode());
            b.setAircraftModel(aircraftModel != null && !aircraftModel.isBlank() ? aircraftModel : "Airbus A350-900");
            b.setWeightKg(weight);
            b.setClaimCarousel(carousel);
            b.setCurrentStage(1);
            b.setStatus("SECURITY CLEARED");

            String checkInTime = LocalTime.now(ZoneOffset.UTC).minusMinutes(12).format(HH_MM);
            String secTime = LocalTime.now(ZoneOffset.UTC).format(HH_MM);
            b.setCheckpoints(new ArrayList<>(List.of(
                    new BaggageCheckpoint(b, 0, "Checked In", checkInTime, "ZRH Terminal · Counter Drop", "done"),
                    new BaggageCheckpoint(b, 1, "Security Cleared", secTime, "Automated EDS · Level 3", "active"),
                    new BaggageCheckpoint(b, 2, "Loaded on Aircraft", "PENDING", "Gate " + gate + " · Forward Hold", "pending"),
                    new BaggageCheckpoint(b, 3, "In Transit", "PENDING", booking.getOriginCode() + " → " + booking.getDestinationCode(), "pending"),
                    new BaggageCheckpoint(b, 4, "Claim Carousel", "PENDING", booking.getDestinationCode() + " Arrival Hall · " + carousel, "pending")
            )));
            return baggageRepository.save(b);
        });
    }

    @Transactional
    public BaggageTrackDto advanceStage(String tagNumber) {
        Baggage b = baggageRepository.findByTagNumberIgnoreCase(tagNumber.trim())
                .or(() -> baggageRepository.findFirstByPnrIgnoreCase(tagNumber.trim()))
                .orElseThrow(() -> new NoSuchElementException("Baggage record not found: " + tagNumber));

        int nextStage = Math.min(4, b.getCurrentStage() + 1);
        b.setCurrentStage(nextStage);
        String now = LocalTime.now(ZoneOffset.UTC).format(HH_MM);

        String[] statusByStage = {
                "CHECKED IN",
                "SECURITY CLEARED",
                "LOADED ON AIRCRAFT",
                "IN TRANSIT",
                "ON " + b.getClaimCarousel().toUpperCase()
        };
        b.setStatus(statusByStage[nextStage]);

        for (BaggageCheckpoint cp : b.getCheckpoints()) {
            if (cp.getStageOrder() < nextStage) {
                cp.setState("done");
                if ("PENDING".equalsIgnoreCase(cp.getTimestampLabel())) {
                    cp.setTimestampLabel(now);
                }
            } else if (cp.getStageOrder() == nextStage) {
                cp.setState("active");
                cp.setTimestampLabel(now);
            } else {
                cp.setState("pending");
            }
        }
        return toDto(baggageRepository.save(b));
    }

    @Transactional
    public BaggageTrackDto issueBagTag(IssueBagTagRequest req) {
        String tag = "BG-" + ThreadLocalRandom.current().nextInt(100000, 999999);
        String flightNumber = req.flightNumber() != null ? req.flightNumber().trim() : "AH 514";
        Flight flight = flightRepository.findByFlightNumberIgnoreCase(flightNumber).orElse(null);

        Baggage b = new Baggage();
        b.setTagNumber(tag);
        b.setPnr(req.pnr() != null ? req.pnr().trim().toUpperCase() : "WALKIN");
        b.setPassengerName(req.passengerName() != null ? req.passengerName().trim() : "Passenger");
        b.setFlightNumber(flightNumber);
        b.setRouteSummary(flight != null ? flight.getRouteCode() : "ZRH → DXB");
        b.setAircraftModel(flight != null ? flight.getAircraftModel() : "Boeing 787-9");
        b.setWeightKg(req.weightKg() != null ? req.weightKg() : new BigDecimal("20.50"));
        b.setClaimCarousel("Carousel 2");
        b.setCurrentStage(0);
        b.setStatus("CHECKED IN");

        String now = LocalTime.now(ZoneOffset.UTC).format(HH_MM);
        b.setCheckpoints(new ArrayList<>(List.of(
                new BaggageCheckpoint(b, 0, "Checked In", now, "ZRH Terminal · Counter Drop", "active"),
                new BaggageCheckpoint(b, 1, "Security Cleared", "PENDING", "Automated EDS · Level 3", "pending"),
                new BaggageCheckpoint(b, 2, "Loaded on Aircraft", "PENDING", "Forward Hold ULD", "pending"),
                new BaggageCheckpoint(b, 3, "In Transit", "PENDING", "Airborne", "pending"),
                new BaggageCheckpoint(b, 4, "Claim Carousel", "PENDING", "Arrival Hall · Carousel 2", "pending")
        )));

        return toDto(baggageRepository.save(b));
    }

    public static BaggageTrackDto toDto(Baggage b) {
        List<CheckpointDto> cps = b.getCheckpoints().stream()
                .map(c -> new CheckpointDto(c.getStageOrder(), c.getTitle(), c.getTimestampLabel(), c.getLocation(), c.getState()))
                .toList();
        return new BaggageTrackDto(
                b.getTagNumber(),
                b.getPnr(),
                b.getPassengerName(),
                b.getFlightNumber(),
                b.getRouteSummary(),
                b.getAircraftModel(),
                b.getWeightKg(),
                b.getClaimCarousel(),
                b.getCurrentStage(),
                b.getStatus(),
                cps
        );
    }
}
