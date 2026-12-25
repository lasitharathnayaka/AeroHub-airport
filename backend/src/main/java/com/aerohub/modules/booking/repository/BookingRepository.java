package com.aerohub.modules.booking.repository;

import com.aerohub.modules.booking.entity.Booking;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    Optional<Booking> findByPnrIgnoreCase(String pnr);
    List<Booking> findByUserEmailIgnoreCaseOrderByIdDesc(String userEmail);
    List<Booking> findByFlightNumberIgnoreCaseOrderByIdAsc(String flightNumber);
}
