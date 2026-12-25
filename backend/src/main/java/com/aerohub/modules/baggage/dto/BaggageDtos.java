package com.aerohub.modules.baggage.dto;

import java.math.BigDecimal;
import java.util.List;

public final class BaggageDtos {

    private BaggageDtos() {}

    public record CheckpointDto(
            int stageOrder,
            String title,
            String timestampLabel,
            String location,
            String state
    ) {}

    public record BaggageTrackDto(
            String tagNumber,
            String pnr,
            String passengerName,
            String flightNumber,
            String routeSummary,
            String aircraftModel,
            BigDecimal weightKg,
            String claimCarousel,
            int currentStage,
            String status,
            List<CheckpointDto> checkpoints
    ) {}

    public record IssueBagTagRequest(
            String pnr,
            String passengerName,
            String flightNumber,
            BigDecimal weightKg
    ) {}
}
