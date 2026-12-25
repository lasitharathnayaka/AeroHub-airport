package com.aerohub.modules.gate.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "gate_assignments")
public class GateAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "gate_code", nullable = false, length = 16)
    private String gateCode;

    @Column(name = "flight_label", nullable = false, length = 80)
    private String flightLabel;

    @Column(name = "start_hour", nullable = false)
    private double startHour;

    @Column(name = "end_hour", nullable = false)
    private double endHour;

    @Column(nullable = false, length = 24)
    private String tone;

    public GateAssignment() {}

    public GateAssignment(String gateCode, String flightLabel, double startHour, double endHour, String tone) {
        this.gateCode = gateCode;
        this.flightLabel = flightLabel;
        this.startHour = startHour;
        this.endHour = endHour;
        this.tone = tone;
    }

    public Long getId() { return id; }
    public String getGateCode() { return gateCode; }
    public void setGateCode(String gateCode) { this.gateCode = gateCode; }
    public String getFlightLabel() { return flightLabel; }
    public void setFlightLabel(String flightLabel) { this.flightLabel = flightLabel; }
    public double getStartHour() { return startHour; }
    public void setStartHour(double startHour) { this.startHour = startHour; }
    public double getEndHour() { return endHour; }
    public void setEndHour(double endHour) { this.endHour = endHour; }
    public String getTone() { return tone; }
    public void setTone(String tone) { this.tone = tone; }
}
