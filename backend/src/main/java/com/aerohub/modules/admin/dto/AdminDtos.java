package com.aerohub.modules.admin.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public final class AdminDtos {

    private AdminDtos() {}

    public record AircraftDto(
            Long id,
            String registration,
            String airline,
            String model,
            int capacity,
            String assignedGate,
            String currentFlight,
            String status,
            String imageUrl
    ) {}

    public record UpsertAircraftRequest(
            @NotBlank String registration,
            @NotBlank String airline,
            @NotBlank String model,
            int capacity,
            String assignedGate,
            String currentFlight,
            @NotBlank String status,
            String imageUrl,
            String destination,
            String departureTime
    ) {}

    public record StaffMemberDto(
            Long id,
            String employeeId,
            String name,
            String email,
            String role,
            String assignment,
            String shift,
            String status
    ) {}

    public record UpsertStaffRequest(
            @NotBlank String employeeId,
            @NotBlank String name,
            @NotBlank @Email String email,
            @NotBlank String role,
            String assignment,
            String shift,
            String status,
            String password
    ) {}

    public record AuditEventDto(
            Long id,
            String time,
            String actor,
            String action,
            String resource,
            String ip,
            String status
    ) {}

    public record CreateAuditEventRequest(
            @NotBlank String action,
            @NotBlank String resource,
            String status,
            String actor,
            String ip
    ) {}

    public record SystemSettingsDto(
            boolean alertBannerActive,
            String alertBannerText,
            int t1Capacity,
            int t2Capacity,
            int t3Capacity,
            String baTokenMask,
            String lhTokenMask,
            String aodbLastSync,
            String baggageLastPoll
    ) {}

    public record UpdateCapacitiesRequest(
            int t1,
            int t2,
            int t3
    ) {}
}
