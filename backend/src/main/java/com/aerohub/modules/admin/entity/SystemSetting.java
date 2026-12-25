package com.aerohub.modules.admin.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;

@Entity
@Table(name = "system_settings")
public class SystemSetting {

    @Id
    private Long id = 1L;

    @Column(name = "alert_banner_active", nullable = false)
    private boolean alertBannerActive = false;

    @Column(name = "alert_banner_text", nullable = false, columnDefinition = "TEXT")
    private String alertBannerText = "Advisory: Severe Crosswind Alert — Runway 16/34 Departure Spacing Active";

    @Column(name = "t1_capacity", nullable = false)
    private int t1Capacity = 2400;

    @Column(name = "t2_capacity", nullable = false)
    private int t2Capacity = 3100;

    @Column(name = "t3_capacity", nullable = false)
    private int t3Capacity = 4200;

    @Column(name = "ba_token_mask", nullable = false, length = 64)
    private String baTokenMask = "sk_ba_•••94a2";

    @Column(name = "lh_token_mask", nullable = false, length = 64)
    private String lhTokenMask = "sk_lh_•••31f8";

    @Column(name = "aodb_last_sync", nullable = false, length = 32)
    private String aodbLastSync = "17:47:00 UTC";

    @Column(name = "baggage_last_poll", nullable = false, length = 32)
    private String baggageLastPoll = "17:47:15 UTC";

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt = OffsetDateTime.now();

    public SystemSetting() {}

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public Long getId() { return id; }
    public boolean isAlertBannerActive() { return alertBannerActive; }
    public void setAlertBannerActive(boolean alertBannerActive) { this.alertBannerActive = alertBannerActive; }
    public String getAlertBannerText() { return alertBannerText; }
    public void setAlertBannerText(String alertBannerText) { this.alertBannerText = alertBannerText; }
    public int getT1Capacity() { return t1Capacity; }
    public void setT1Capacity(int t1Capacity) { this.t1Capacity = t1Capacity; }
    public int getT2Capacity() { return t2Capacity; }
    public void setT2Capacity(int t2Capacity) { this.t2Capacity = t2Capacity; }
    public int getT3Capacity() { return t3Capacity; }
    public void setT3Capacity(int t3Capacity) { this.t3Capacity = t3Capacity; }
    public String getBaTokenMask() { return baTokenMask; }
    public void setBaTokenMask(String baTokenMask) { this.baTokenMask = baTokenMask; }
    public String getLhTokenMask() { return lhTokenMask; }
    public void setLhTokenMask(String lhTokenMask) { this.lhTokenMask = lhTokenMask; }
    public String getAodbLastSync() { return aodbLastSync; }
    public void setAodbLastSync(String aodbLastSync) { this.aodbLastSync = aodbLastSync; }
    public String getBaggageLastPoll() { return baggageLastPoll; }
    public void setBaggageLastPoll(String baggageLastPoll) { this.baggageLastPoll = baggageLastPoll; }
}
