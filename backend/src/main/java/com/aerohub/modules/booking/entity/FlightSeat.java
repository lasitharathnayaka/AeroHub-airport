package com.aerohub.modules.booking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import jakarta.persistence.Version;

@Entity
@Table(
        name = "flight_seats",
        uniqueConstraints = @UniqueConstraint(name = "uq_flight_seat", columnNames = {"flight_number", "seat_code"})
)
public class FlightSeat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "flight_number", nullable = false, length = 20)
    private String flightNumber;

    @Column(name = "seat_code", nullable = false, length = 8)
    private String seatCode;

    @Column(nullable = false)
    private boolean occupied;

    @Column(name = "booked_pnr", length = 16)
    private String bookedPnr;

    @Version
    @Column(nullable = false)
    private Long version = 0L;

    public FlightSeat() {}

    public FlightSeat(String flightNumber, String seatCode, boolean occupied, String bookedPnr) {
        this.flightNumber = flightNumber;
        this.seatCode = seatCode;
        this.occupied = occupied;
        this.bookedPnr = bookedPnr;
    }

    public Long getId() { return id; }
    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }
    public String getSeatCode() { return seatCode; }
    public void setSeatCode(String seatCode) { this.seatCode = seatCode; }
    public boolean isOccupied() { return occupied; }
    public void setOccupied(boolean occupied) { this.occupied = occupied; }
    public String getBookedPnr() { return bookedPnr; }
    public void setBookedPnr(String bookedPnr) { this.bookedPnr = bookedPnr; }
    public Long getVersion() { return version; }
}
