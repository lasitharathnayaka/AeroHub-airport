package com.aerohub.modules.alert.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(
        name = "alert_subscriptions",
        uniqueConstraints = @UniqueConstraint(name = "uq_alert_sub", columnNames = {"user_email", "channel_tab"})
)
public class AlertSubscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_email", nullable = false, length = 160)
    private String userEmail;

    @Column(name = "channel_tab", nullable = false, length = 24)
    private String channelTab;

    @Column(name = "gate_alerts", nullable = false)
    private boolean gateAlerts = true;

    @Column(name = "delay_alerts", nullable = false)
    private boolean delayAlerts = true;

    @Column(name = "boarding_alerts", nullable = false)
    private boolean boardingAlerts = true;

    @Column(name = "baggage_alerts", nullable = false)
    private boolean baggageAlerts = true;

    public AlertSubscription() {}

    public Long getId() { return id; }
    public String getUserEmail() { return userEmail; }
    public void setUserEmail(String userEmail) { this.userEmail = userEmail; }
    public String getChannelTab() { return channelTab; }
    public void setChannelTab(String channelTab) { this.channelTab = channelTab; }
    public boolean isGateAlerts() { return gateAlerts; }
    public void setGateAlerts(boolean gateAlerts) { this.gateAlerts = gateAlerts; }
    public boolean isDelayAlerts() { return delayAlerts; }
    public void setDelayAlerts(boolean delayAlerts) { this.delayAlerts = delayAlerts; }
    public boolean isBoardingAlerts() { return boardingAlerts; }
    public void setBoardingAlerts(boolean boardingAlerts) { this.boardingAlerts = boardingAlerts; }
    public boolean isBaggageAlerts() { return baggageAlerts; }
    public void setBaggageAlerts(boolean baggageAlerts) { this.baggageAlerts = baggageAlerts; }
}
