package com.aerohub.modules.baggage.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "baggage_checkpoints")
public class BaggageCheckpoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "baggage_id", nullable = false)
    private Baggage baggage;

    @Column(name = "stage_order", nullable = false)
    private int stageOrder;

    @Column(nullable = false, length = 80)
    private String title;

    @Column(name = "timestamp_label", nullable = false, length = 32)
    private String timestampLabel;

    @Column(nullable = false, length = 120)
    private String location;

    @Column(nullable = false, length = 16)
    private String state;

    public BaggageCheckpoint() {}

    public BaggageCheckpoint(Baggage baggage, int stageOrder, String title, String timestampLabel, String location, String state) {
        this.baggage = baggage;
        this.stageOrder = stageOrder;
        this.title = title;
        this.timestampLabel = timestampLabel;
        this.location = location;
        this.state = state;
    }

    public Long getId() { return id; }
    public int getStageOrder() { return stageOrder; }
    public String getTitle() { return title; }
    public String getTimestampLabel() { return timestampLabel; }
    public void setTimestampLabel(String timestampLabel) { this.timestampLabel = timestampLabel; }
    public String getLocation() { return location; }
    public String getState() { return state; }
    public void setState(String state) { this.state = state; }
}
