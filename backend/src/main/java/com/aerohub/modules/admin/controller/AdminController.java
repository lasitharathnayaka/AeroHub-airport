package com.aerohub.modules.admin.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.admin.dto.AdminDtos.AircraftDto;
import com.aerohub.modules.admin.dto.AdminDtos.AuditEventDto;
import com.aerohub.modules.admin.dto.AdminDtos.CreateAuditEventRequest;
import com.aerohub.modules.admin.dto.AdminDtos.StaffMemberDto;
import com.aerohub.modules.admin.dto.AdminDtos.SystemSettingsDto;
import com.aerohub.modules.admin.dto.AdminDtos.UpdateCapacitiesRequest;
import com.aerohub.modules.admin.dto.AdminDtos.UpsertAircraftRequest;
import com.aerohub.modules.admin.dto.AdminDtos.UpsertStaffRequest;
import com.aerohub.modules.admin.service.AdminService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/api/health")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("status", "UP", "service", "aerohub-backend", "database", "Neon Cloud PostgreSQL"));
    }

    // ---- Fleet & Aircraft ----

    @GetMapping("/api/admin/aircraft")
    public ApiResponse<List<AircraftDto>> listAircraft() {
        return ApiResponse.ok(adminService.listAircraft());
    }

    @PostMapping("/api/admin/aircraft")
    public ApiResponse<AircraftDto> createAircraft(@Valid @RequestBody UpsertAircraftRequest request) {
        return ApiResponse.ok("Aircraft registered", adminService.createAircraft(request));
    }

    @PutMapping("/api/admin/aircraft/{id}")
    public ApiResponse<AircraftDto> updateAircraft(
            @PathVariable Long id,
            @Valid @RequestBody UpsertAircraftRequest request
    ) {
        return ApiResponse.ok("Aircraft updated", adminService.updateAircraft(id, request));
    }

    @DeleteMapping("/api/admin/aircraft/{id}")
    public ApiResponse<Void> deleteAircraft(@PathVariable Long id) {
        adminService.deleteAircraft(id);
        return ApiResponse.ok("Aircraft removed", null);
    }

    // ---- Staff Directory ----

    @GetMapping("/api/admin/staff")
    public ApiResponse<List<StaffMemberDto>> listStaff() {
        return ApiResponse.ok(adminService.listStaff());
    }

    @PostMapping("/api/admin/staff")
    public ApiResponse<StaffMemberDto> createStaff(@Valid @RequestBody UpsertStaffRequest request) {
        return ApiResponse.ok("Staff member onboarded", adminService.createStaff(request));
    }

    @PutMapping("/api/admin/staff/{id}")
    public ApiResponse<StaffMemberDto> updateStaff(
            @PathVariable Long id,
            @Valid @RequestBody UpsertStaffRequest request
    ) {
        return ApiResponse.ok("Staff member updated", adminService.updateStaff(id, request));
    }

    @PatchMapping("/api/admin/staff/{id}/toggle-duty")
    public ApiResponse<StaffMemberDto> toggleDuty(@PathVariable Long id) {
        return ApiResponse.ok("Duty status updated", adminService.toggleStaffDuty(id));
    }

    @DeleteMapping("/api/admin/staff/{id}")
    public ApiResponse<Void> deleteStaff(@PathVariable Long id) {
        adminService.deleteStaff(id);
        return ApiResponse.ok("Staff member removed", null);
    }

    // ---- Audit Logs & System Settings ----

    @GetMapping("/api/admin/audit-logs")
    public ApiResponse<List<AuditEventDto>> listAuditLogs() {
        return ApiResponse.ok(adminService.listAuditLogs());
    }

    @PostMapping("/api/admin/audit-logs")
    public ApiResponse<AuditEventDto> createAuditLog(@Valid @RequestBody CreateAuditEventRequest request) {
        return ApiResponse.ok(adminService.createAuditEvent(request));
    }

    @GetMapping("/api/admin/settings")
    public ApiResponse<SystemSettingsDto> getSettings() {
        return ApiResponse.ok(adminService.getSettings());
    }

    @PostMapping("/api/admin/settings/alert-banner/toggle")
    public ApiResponse<SystemSettingsDto> toggleAlertBanner() {
        return ApiResponse.ok("Alert banner updated", adminService.toggleAlertBanner());
    }

    @PutMapping("/api/admin/settings/capacities")
    public ApiResponse<SystemSettingsDto> updateCapacities(@RequestBody UpdateCapacitiesRequest request) {
        return ApiResponse.ok("Terminal capacities updated", adminService.updateCapacities(request));
    }

    @PostMapping("/api/admin/settings/tokens/{partnerId}/rotate")
    public ApiResponse<SystemSettingsDto> rotateToken(@PathVariable String partnerId) {
        return ApiResponse.ok("Partner API token rotated", adminService.rotatePartnerToken(partnerId));
    }

    @PostMapping("/api/admin/settings/cron/{jobKey}/run")
    public ApiResponse<SystemSettingsDto> runCron(@PathVariable String jobKey) {
        return ApiResponse.ok("Cron job executed", adminService.triggerCron(jobKey));
    }
}
