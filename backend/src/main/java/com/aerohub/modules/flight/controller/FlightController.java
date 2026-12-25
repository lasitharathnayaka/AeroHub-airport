package com.aerohub.modules.flight.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.flight.dto.FlightDtos.FlightDto;
import com.aerohub.modules.flight.dto.FlightDtos.UpdateCounterGateRequest;
import com.aerohub.modules.flight.dto.FlightDtos.UpdateFlightDispatchRequest;
import com.aerohub.modules.flight.service.FlightService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class FlightController {

    private final FlightService flightService;

    public FlightController(FlightService flightService) {
        this.flightService = flightService;
    }

    @GetMapping("/api/flights")
    public ApiResponse<List<FlightDto>> listFlights(
            @RequestParam(required = false) String direction
    ) {
        return ApiResponse.ok(flightService.listFlights(direction));
    }

    @GetMapping("/api/flights/{flightId}")
    public ApiResponse<FlightDto> getFlight(@PathVariable String flightId) {
        return ApiResponse.ok(flightService.getFlightByCodeOrId(flightId));
    }

    @PatchMapping("/api/staff/flights/{flightId}/dispatch")
    public ApiResponse<FlightDto> updateDispatch(
            @PathVariable String flightId,
            @RequestBody UpdateFlightDispatchRequest request
    ) {
        return ApiResponse.ok("Flight status broadcasted", flightService.updateDispatch(flightId, request));
    }

    @PatchMapping("/api/staff/flights/{flightId}/counter-gate")
    public ApiResponse<FlightDto> updateCounterGate(
            @PathVariable String flightId,
            @RequestBody UpdateCounterGateRequest request
    ) {
        return ApiResponse.ok("Counter & gate assignment updated", flightService.updateCounterGate(flightId, request));
    }

    @PostMapping("/api/staff/flights/{flightId}/turnaround/advance")
    public ApiResponse<FlightDto> advanceTurnaround(@PathVariable String flightId) {
        return ApiResponse.ok("Turnaround milestone advanced", flightService.advanceTurnaround(flightId));
    }
}
