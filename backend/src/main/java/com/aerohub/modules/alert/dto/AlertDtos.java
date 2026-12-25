package com.aerohub.modules.alert.dto;

import jakarta.validation.constraints.NotBlank;

public final class AlertDtos {

    private AlertDtos() {}

    public record AlertDto(
            Long id,
            String title,
            String message,
            String category,
            String flightCode,
            String time
    ) {}

    public record BroadcastAlertRequest(
            @NotBlank String title,
            @NotBlank String message,
            @NotBlank String category,
            String flightCode
    ) {}

    public record AlertPreferenceDto(
            String channelTab,
            boolean gate,
            boolean delay,
            boolean boarding,
            boolean baggage
    ) {}
}
