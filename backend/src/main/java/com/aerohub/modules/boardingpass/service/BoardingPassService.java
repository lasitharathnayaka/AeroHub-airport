package com.aerohub.modules.boardingpass.service;

import com.aerohub.modules.boardingpass.dto.BoardingPassDto;
import com.aerohub.modules.booking.entity.Booking;
import com.aerohub.modules.booking.repository.BookingRepository;
import java.util.NoSuchElementException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BoardingPassService {

    private final BookingRepository bookingRepository;

    public BoardingPassService(BookingRepository bookingRepository) {
        this.bookingRepository = bookingRepository;
    }

    @Transactional(readOnly = true)
    public BoardingPassDto getBoardingPass(String pnr) {
        Booking b = bookingRepository.findByPnrIgnoreCase(pnr.trim())
                .orElseThrow(() -> new NoSuchElementException("Boarding pass not found for PNR: " + pnr));

        String qr = String.format(
                "AEROHUB-BCBP|PNR:%s|PAX:%s|FLT:%s|SEAT:%s|GATE:%s",
                b.getPnr(), b.getPassengerName(), b.getFlightNumber(), b.getSeatNumber(), b.getGateCode()
        );

        return new BoardingPassDto(
                b.getPnr(),
                b.getPassengerName(),
                b.getFlightNumber(),
                b.getOriginCode(),
                b.getDestinationCode(),
                b.getDepartureDate(),
                b.getDepartureTime(),
                "21:10",
                b.getGateCode(),
                b.getSeatNumber(),
                b.getCabinClass(),
                b.getBoardingZone(),
                b.getStatus(),
                qr
        );
    }
}
