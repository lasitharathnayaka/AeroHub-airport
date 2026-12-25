package com.aerohub.modules.flight.dto;

public final class FlightDtos {

    private FlightDtos() {}

    public record FlightDto(
            Long id,
            String flightNumber,
            String airline,
            String origin,
            String destination,
            String routeCode,
            String direction,
            String stdTime,
            String etdTime,
            String terminal,
            String gateCode,
            String counterRange,
            String status,
            String aircraftModel,
            int turnaroundStage,
            int loadPct,
            int subscribedPassengers,
            String opsNote
    ) {}

    public record UpdateFlightDispatchRequest(
            String status,
            String etdTime,
            String gateCode,
            String counterRange,
            String opsNote
    ) {}

    public record UpdateCounterGateRequest(
            String gateCode,
            String counterRange
    ) {}
}
