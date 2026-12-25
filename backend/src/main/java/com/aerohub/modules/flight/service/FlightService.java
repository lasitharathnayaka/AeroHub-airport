package com.aerohub.modules.flight.service;

import com.aerohub.modules.admin.entity.AuditLog;
import com.aerohub.modules.admin.repository.AuditLogRepository;
import com.aerohub.modules.flight.dto.FlightDtos.FlightDto;
import com.aerohub.modules.flight.dto.FlightDtos.UpdateCounterGateRequest;
import com.aerohub.modules.flight.dto.FlightDtos.UpdateFlightDispatchRequest;
import com.aerohub.modules.flight.entity.Flight;
import com.aerohub.modules.flight.repository.FlightRepository;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FlightService {

    private static final DateTimeFormatter UTC_FMT = DateTimeFormatter.ofPattern("HH:mm:ss");

    private final FlightRepository flightRepository;
    private final AuditLogRepository auditLogRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public FlightService(
            FlightRepository flightRepository,
            AuditLogRepository auditLogRepository,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.flightRepository = flightRepository;
        this.auditLogRepository = auditLogRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional(readOnly = true)
    public List<FlightDto> listFlights(String direction) {
        List<Flight> flights = (direction != null && !direction.isBlank())
                ? flightRepository.findByDirectionIgnoreCaseOrderByStdTimeAsc(direction.trim())
                : flightRepository.findAllByOrderByStdTimeAsc();
        return flights.stream().map(FlightService::toDto).toList();
    }

    @Transactional(readOnly = true)
    public FlightDto getFlightByCodeOrId(String codeOrId) {
        Flight flight = resolveFlight(codeOrId);
        return toDto(flight);
    }

    @Transactional
    public FlightDto updateDispatch(String codeOrId, UpdateFlightDispatchRequest req) {
        Flight flight = resolveFlight(codeOrId);
        if (req.status() != null && !req.status().isBlank()) {
            flight.setStatus(req.status().trim().toUpperCase());
        }
        if (req.etdTime() != null && !req.etdTime().isBlank()) {
            flight.setEtdTime(req.etdTime().trim());
        }
        if (req.gateCode() != null && !req.gateCode().isBlank()) {
            flight.setGateCode(req.gateCode().trim().toUpperCase());
        }
        if (req.counterRange() != null && !req.counterRange().isBlank()) {
            flight.setCounterRange(req.counterRange().trim());
        }
        if (req.opsNote() != null) {
            flight.setOpsNote(req.opsNote().trim());
        }
        Flight saved = flightRepository.save(flight);
        FlightDto dto = toDto(saved);

        messagingTemplate.convertAndSend("/topic/flights", dto);
        recordAudit("Ops_ElenaV", "Updated " + saved.getFlightNumber() + " -> " + saved.getStatus() + " (Gate " + saved.getGateCode() + ")", "Flight Dispatch");
        return dto;
    }

    @Transactional
    public FlightDto updateCounterGate(String codeOrId, UpdateCounterGateRequest req) {
        Flight flight = resolveFlight(codeOrId);
        if (req.gateCode() != null && !req.gateCode().isBlank()) {
            flight.setGateCode(req.gateCode().trim().toUpperCase());
        }
        if (req.counterRange() != null && !req.counterRange().isBlank()) {
            flight.setCounterRange(req.counterRange().trim());
        }
        Flight saved = flightRepository.save(flight);
        FlightDto dto = toDto(saved);

        messagingTemplate.convertAndSend("/topic/flights", dto);
        recordAudit("Ops_ElenaV", "Updated counter/gate for " + saved.getFlightNumber() + " to " + saved.getCounterRange() + " / " + saved.getGateCode(), "Gate Assignment");
        return dto;
    }

    @Transactional
    public FlightDto advanceTurnaround(String codeOrId) {
        Flight flight = resolveFlight(codeOrId);
        int nextStage = Math.min(4, flight.getTurnaroundStage() + 1);
        flight.setTurnaroundStage(nextStage);
        if (nextStage == 3 && !"BOARDING".equals(flight.getStatus())) {
            flight.setStatus("BOARDING");
        }
        Flight saved = flightRepository.save(flight);
        FlightDto dto = toDto(saved);
        messagingTemplate.convertAndSend("/topic/flights", dto);
        return dto;
    }

    private Flight resolveFlight(String codeOrId) {
        String normalized = codeOrId.replace("-", " ").trim();
        return flightRepository.findByFlightNumberIgnoreCase(normalized)
                .or(() -> flightRepository.findByFlightNumberIgnoreCase(codeOrId.trim()))
                .or(() -> {
                    try {
                        return flightRepository.findById(Long.parseLong(codeOrId));
                    } catch (NumberFormatException ex) {
                        return java.util.Optional.empty();
                    }
                })
                .orElseThrow(() -> new NoSuchElementException("Flight not found: " + codeOrId));
    }

    private void recordAudit(String actor, String action, String resource) {
        AuditLog log = auditLogRepository.save(new AuditLog(
                LocalTime.now(ZoneOffset.UTC).format(UTC_FMT),
                actor,
                action,
                resource,
                "10.42.19.40",
                "SUCCESS"
        ));
        messagingTemplate.convertAndSend("/topic/audit", log);
    }

    public static FlightDto toDto(Flight f) {
        return new FlightDto(
                f.getId(),
                f.getFlightNumber(),
                f.getAirline(),
                f.getOrigin(),
                f.getDestination(),
                f.getRouteCode(),
                f.getDirection(),
                f.getStdTime(),
                f.getEtdTime(),
                f.getTerminal(),
                f.getGateCode(),
                f.getCounterRange(),
                f.getStatus(),
                f.getAircraftModel(),
                f.getTurnaroundStage(),
                f.getLoadPct(),
                f.getSubscribedPassengers(),
                f.getOpsNote()
        );
    }
}
