package com.aerohub.modules.booking.entity;

import com.aerohub.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "bookings")
public class Booking extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 16)
    private String pnr;

    @Column(name = "user_email", length = 160)
    private String userEmail;

    @Column(name = "passenger_name", nullable = false, length = 140)
    private String passengerName;

    @Column(name = "last_name", nullable = false, length = 80)
    private String lastName;

    @Column(name = "flight_number", nullable = false, length = 20)
    private String flightNumber;

    @Column(name = "origin_code", nullable = false, length = 8)
    private String originCode;

    @Column(name = "destination_code", nullable = false, length = 8)
    private String destinationCode;

    @Column(name = "departure_date", nullable = false, length = 32)
    private String departureDate;

    @Column(name = "departure_time", nullable = false, length = 20)
    private String departureTime;

    @Column(name = "gate_code", nullable = false, length = 16)
    private String gateCode;

    @Column(name = "cabin_class", nullable = false, length = 24)
    private String cabinClass;

    @Column(name = "seat_number", nullable = false, length = 8)
    private String seatNumber;

    @Column(name = "boarding_zone", nullable = false, length = 16)
    private String boardingZone;

    @Column(nullable = false, length = 24)
    private String status;

    @Column(name = "bag_count", nullable = false)
    private int bagCount = 1;

    public Booking() {}

    public Long getId() { return id; }
    public String getPnr() { return pnr; }
    public void setPnr(String pnr) { this.pnr = pnr; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getPassengerName() { return passengerName; }
    public void setPassengerName(String passengerName) { this.passengerName = passengerName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }
    public String getOriginCode() { return originCode; }
    public void setOriginCode(String originCode) { this.originCode = originCode; }
    public String getDestinationCode() { return destinationCode; }
    public void setDestinationCode(String destinationCode) { this.destinationCode = destinationCode; }
    public String getDepartureDate() { return departureDate; }
    public void setDepartureDate(String departureDate) { this.departureDate = departureDate; }
    public String getDepartureTime() { return departureTime; }
    public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }
    public String getGateCode() { return gateCode; }
    public void setGateCode(String gateCode) { this.gateCode = gateCode; }
    public String getCabinClass() { return cabinClass; }
    public void setCabinClass(String cabinClass) { this.cabinClass = cabinClass; }
    public String getSeatNumber() { return seatNumber; }
    public void setSeatNumber(String seatNumber) { this.seatNumber = seatNumber; }
    public String getBoardingZone() { return boardingZone; }
    public void setBoardingZone(String boardingZone) { this.boardingZone = boardingZone; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public int getBagCount() { return bagCount; }
    public void setBagCount(int bagCount) { this.bagCount = bagCount; }
}
