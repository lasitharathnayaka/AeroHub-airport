package com.aerohub.modules.baggage.entity;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "baggage_items")
public class Baggage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tag_number", nullable = false, unique = true, length = 24)
    private String tagNumber;

    @Column(nullable = false, length = 16)
    private String pnr;

    @Column(name = "passenger_name", nullable = false, length = 140)
    private String passengerName;

    @Column(name = "flight_number", nullable = false, length = 20)
    private String flightNumber;

    @Column(name = "route_summary", nullable = false, length = 64)
    private String routeSummary;

    @Column(name = "aircraft_model", nullable = false, length = 80)
    private String aircraftModel;

    @Column(name = "weight_kg", nullable = false, precision = 5, scale = 2)
    private BigDecimal weightKg;

    @Column(name = "claim_carousel", nullable = false, length = 32)
    private String claimCarousel;

    @Column(name = "current_stage", nullable = false)
    private int currentStage = 0;

    @Column(nullable = false, length = 32)
    private String status = "CHECKED IN";

    @OneToMany(mappedBy = "baggage", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @OrderBy("stageOrder ASC")
    private List<BaggageCheckpoint> checkpoints = new ArrayList<>();

    public Baggage() {}

    public Long getId() { return id; }
    public String getTagNumber() { return tagNumber; }
    public void setTagNumber(String tagNumber) { this.tagNumber = tagNumber; }
    public String getPnr() { return pnr; }
    public void setPnr(String pnr) { this.pnr = pnr; }
    public String getPassengerName() { return passengerName; }
    public void setPassengerName(String passengerName) { this.passengerName = passengerName; }
    public String getFlightNumber() { return flightNumber; }
    public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }
    public String getRouteSummary() { return routeSummary; }
    public void setRouteSummary(String routeSummary) { this.routeSummary = routeSummary; }
    public String getAircraftModel() { return aircraftModel; }
    public void setAircraftModel(String aircraftModel) { this.aircraftModel = aircraftModel; }
    public BigDecimal getWeightKg() { return weightKg; }
    public void setWeightKg(BigDecimal weightKg) { this.weightKg = weightKg; }
    public String getClaimCarousel() { return claimCarousel; }
    public void setClaimCarousel(String claimCarousel) { this.claimCarousel = claimCarousel; }
    public int getCurrentStage() { return currentStage; }
    public void setCurrentStage(int currentStage) { this.currentStage = currentStage; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<BaggageCheckpoint> getCheckpoints() { return checkpoints; }
    public void setCheckpoints(List<BaggageCheckpoint> checkpoints) { this.checkpoints = checkpoints; }
}
