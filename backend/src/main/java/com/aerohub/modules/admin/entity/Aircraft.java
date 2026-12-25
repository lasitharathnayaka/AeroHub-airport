package com.aerohub.modules.admin.entity;

import com.aerohub.common.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "aircraft")
public class Aircraft extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 24)
    private String registration;

    @Column(nullable = false, length = 120)
    private String airline;

    @Column(nullable = false, length = 120)
    private String model;

    @Column(nullable = false)
    private int capacity;

    @Column(name = "assigned_gate", nullable = false, length = 24)
    private String assignedGate;

    @Column(name = "current_flight", nullable = false, length = 24)
    private String currentFlight = "—";

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "image_url", nullable = false, columnDefinition = "TEXT")
    private String imageUrl;

    public Aircraft() {}

    public Long getId() { return id; }
    public String getRegistration() { return registration; }
    public void setRegistration(String registration) { this.registration = registration; }
    public String getAirline() { return airline; }
    public void setAirline(String airline) { this.airline = airline; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }
    public String getAssignedGate() { return assignedGate; }
    public void setAssignedGate(String assignedGate) { this.assignedGate = assignedGate; }
    public String getCurrentFlight() { return currentFlight; }
    public void setCurrentFlight(String currentFlight) { this.currentFlight = currentFlight; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
