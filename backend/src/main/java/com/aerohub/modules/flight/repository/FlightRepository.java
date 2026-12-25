package com.aerohub.modules.flight.repository;

import com.aerohub.modules.flight.entity.Flight;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlightRepository extends JpaRepository<Flight, Long> {
    List<Flight> findAllByOrderByStdTimeAsc();
    List<Flight> findByDirectionIgnoreCaseOrderByStdTimeAsc(String direction);
    Optional<Flight> findByFlightNumberIgnoreCase(String flightNumber);
}
