package com.aerohub.modules.manifest.service;

import com.aerohub.modules.admin.entity.AuditLog;
import com.aerohub.modules.admin.repository.AuditLogRepository;
import com.aerohub.modules.booking.dto.BookingDtos.BookingDto;
import com.aerohub.modules.booking.entity.Booking;
import com.aerohub.modules.booking.repository.BookingRepository;
import com.aerohub.modules.booking.service.BookingService;
import com.aerohub.modules.manifest.dto.ManifestDtos.ReassignSeatRequest;
import com.aerohub.modules.manifest.dto.ManifestDtos.UpgradePassengerRequest;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ManifestService {

    private static final DateTimeFormatter UTC_FMT = DateTimeFormatter.ofPattern("HH:mm:ss");

    private final BookingRepository bookingRepository;
    private final AuditLogRepository auditLogRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public ManifestService(
            BookingRepository bookingRepository,
            AuditLogRepository auditLogRepository,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.bookingRepository = bookingRepository;
        this.auditLogRepository = auditLogRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional(readOnly = true)
    public List<BookingDto> getFlightManifest(String flightNumber) {
        String normalized = flightNumber.replace("-", " ").trim();
        return bookingRepository.findByFlightNumberIgnoreCaseOrderByIdAsc(normalized)
                .stream()
                .map(BookingService::toDto)
                .toList();
    }

    @Transactional
    public BookingDto markBoarded(String pnr) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new NoSuchElementException("Passenger PNR not found: " + pnr));
        booking.setStatus("BOARDED");
        Booking saved = bookingRepository.save(booking);
        recordAudit("Boarded passenger " + saved.getPassengerName() + " (PNR " + saved.getPnr() + ")");
        return BookingService.toDto(saved);
    }

    @Transactional
    public BookingDto reassignSeat(String pnr, ReassignSeatRequest req) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new NoSuchElementException("Passenger PNR not found: " + pnr));
        booking.setSeatNumber(req.seatNumber().trim().toUpperCase());
        if (req.cabinClass() != null && !req.cabinClass().isBlank()) {
            booking.setCabinClass(req.cabinClass().trim());
        }
        Booking saved = bookingRepository.save(booking);
        recordAudit("Reassigned seat for " + saved.getPnr() + " to " + saved.getSeatNumber());
        return BookingService.toDto(saved);
    }

    @Transactional
    public BookingDto processUpgrade(String pnr, UpgradePassengerRequest req) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new NoSuchElementException("Passenger PNR not found: " + pnr));
        booking.setSeatNumber(req.newSeatNumber().trim().toUpperCase());
        booking.setCabinClass(req.newCabinClass().trim());
        booking.setBoardingZone("Zone 1");
        Booking saved = bookingRepository.save(booking);
        recordAudit("Processed gate upgrade for " + saved.getPassengerName() + " -> " + saved.getCabinClass() + " " + saved.getSeatNumber());
        return BookingService.toDto(saved);
    }

    @Transactional
    public BookingDto incrementBagCount(String pnr) {
        Booking booking = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new NoSuchElementException("Passenger PNR not found: " + pnr));
        booking.setBagCount(booking.getBagCount() + 1);
        return BookingService.toDto(bookingRepository.save(booking));
    }

    private void recordAudit(String action) {
        AuditLog log = auditLogRepository.save(new AuditLog(
                LocalTime.now(ZoneOffset.UTC).format(UTC_FMT),
                "Agent_Counter24",
                action,
                "Passenger Manifest",
                "10.42.20.24",
                "SUCCESS"
        ));
        messagingTemplate.convertAndSend("/topic/audit", log);
    }
}
