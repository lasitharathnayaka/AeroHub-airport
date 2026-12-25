package com.aerohub.modules.booking.repository;

import com.aerohub.modules.booking.entity.FlightSeat;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlightSeatRepository extends JpaRepository<FlightSeat, Long> {
    List<FlightSeat> findByFlightNumberIgnoreCaseAndOccupiedTrue(String flightNumber);
    Optional<FlightSeat> findByFlightNumberIgnoreCaseAndSeatCodeIgnoreCase(String flightNumber, String seatCode);
}
