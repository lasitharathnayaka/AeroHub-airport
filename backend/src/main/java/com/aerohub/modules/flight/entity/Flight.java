package com.aerohub.modules.flight.entity;

import com.aerohub.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "flights")
public class Flight extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "flight_number", nullable = false, unique = true, length = 20)
    private String flightNumber;

    @Column(nullable = false, length = 120)
    private String airline;

    @Column(nullable = false, length = 80)
    private String origin;

    @Column(nullable = false, length = 80)
    private String destination;

    @Column(name = "route_code", nullable = false, length = 32)
    private String routeCode;

    @Column(nullable = false, length = 16)
    private String direction = "DEPARTURE";

    @Column(name = "std_time", nullable = false, length = 20)
    private String stdTime;

    @Column(name = "etd_time", nullable = false, length = 20)
    private String etdTime;

    @Column(nullable = false, length = 16)
    private String terminal;

    @Column(name = "gate_code", nullable = false, length = 16)
    private String gateCode;

    @Column(name = "counter_range", nullable = false, length = 32)
    private String counterRange;

    @Column(nullable = false, length = 24)
    private String status;

    @Column(name = "aircraft_model", nullable = false, length = 80)
    private String aircraftModel;

    @Column(name = "turnaround_stage", nullable = false)
    private int turnaroundStage = 2;

    @Column(name = "load_pct", nullable = false)
    private int loadPct = 88;

    @Column(name = "subscribed_passengers", nullable = false)
    private int subscribedPassengers = 180;

    @Column(name = "ops_note", columnDefinition = "TEXT")
    private String opsNote;

    public Flight() {}

    public Long getId() { return id; }
    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }
    public String getAirline() { return airline; }
    public void setAirline(String airline) { this.airline = airline; }
    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }
    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }
    public String getRouteCode() { return routeCode; }
    public void setRouteCode(String routeCode) { this.routeCode = routeCode; }
    public String getDirection() { return direction; }
    public void setDirection(String direction) { this.direction = direction; }
    public String getStdTime() { return stdTime; }
    public void setStdTime(String stdTime) { this.stdTime = stdTime; }
    public String getEtdTime() { return etdTime; }
    public void setEtdTime(String etdTime) { this.etdTime = etdTime; }
    public String getTerminal() { return terminal; }
    public void setTerminal(String terminal) { this.terminal = terminal; }
    public String getGateCode() { return gateCode; }
    public void setGateCode(String gateCode) { this.gateCode = gateCode; }
    public String getCounterRange() { return counterRange; }
    public void setCounterRange(String counterRange) { this.counterRange = counterRange; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAircraftModel() { return aircraftModel; }
    public void setAircraftModel(String aircraftModel) { this.aircraftModel = aircraftModel; }
    public int getTurnaroundStage() { return turnaroundStage; }
    public void setTurnaroundStage(int turnaroundStage) { this.turnaroundStage = turnaroundStage; }
    public int getLoadPct() { return loadPct; }
    public void setLoadPct(int loadPct) { this.loadPct = loadPct; }
    public int getSubscribedPassengers() { return subscribedPassengers; }
    public void setSubscribedPassengers(int subscribedPassengers) { this.subscribedPassengers = subscribedPassengers; }
    public String getOpsNote() { return opsNote; }
    public void setOpsNote(String opsNote) { this.opsNote = opsNote; }
}
