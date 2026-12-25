package com.aerohub.modules.alert.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.alert.dto.AlertDtos.AlertDto;
import com.aerohub.modules.alert.dto.AlertDtos.AlertPreferenceDto;
import com.aerohub.modules.alert.dto.AlertDtos.BroadcastAlertRequest;
import com.aerohub.modules.alert.service.AlertService;
import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping("/api/alerts")
    public ApiResponse<List<AlertDto>> listAlerts() {
        return ApiResponse.ok(alertService.listAlerts());
    }

    @PostMapping("/api/staff/alerts/broadcast")
    public ApiResponse<AlertDto> broadcast(@Valid @RequestBody BroadcastAlertRequest request) {
        return ApiResponse.ok("Live alert broadcasted", alertService.broadcast(request));
    }

    @DeleteMapping("/api/alerts/{id}")
    public ApiResponse<Void> dismiss(@PathVariable Long id) {
        alertService.deleteAlert(id);
        return ApiResponse.ok("Alert dismissed", null);
    }

    @DeleteMapping("/api/alerts")
    public ApiResponse<Void> clearAll() {
        alertService.clearAllAlerts();
        return ApiResponse.ok("All alerts cleared", null);
    }

    @PutMapping("/api/alerts/preferences")
    public ApiResponse<AlertPreferenceDto> updatePreferences(
            @RequestBody AlertPreferenceDto request,
            Principal principal
    ) {
        String email = principal != null ? principal.getName() : null;
        return ApiResponse.ok(alertService.savePreferences(email, request));
    }
}
