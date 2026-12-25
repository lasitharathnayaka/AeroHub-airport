package com.aerohub.modules.gate.dto;

import jakarta.validation.constraints.NotBlank;

public final class GateDtos {

    private GateDtos() {}

    public record GateBlockDto(
            Long id,
            String gate,
            String label,
            double startHour,
            double endHour,
            String tone
    ) {}

    public record UpsertGateBlockRequest(
            @NotBlank String gate,
            @NotBlank String label,
            double startHour,
            double endHour,
            @NotBlank String tone
    ) {}
}
