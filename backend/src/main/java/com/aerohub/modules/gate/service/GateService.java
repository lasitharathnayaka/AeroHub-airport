package com.aerohub.modules.gate.service;

import com.aerohub.modules.admin.entity.AuditLog;
import com.aerohub.modules.admin.repository.AuditLogRepository;
import com.aerohub.modules.flight.entity.Flight;
import com.aerohub.modules.flight.repository.FlightRepository;
import com.aerohub.modules.flight.service.FlightService;
import com.aerohub.modules.gate.dto.GateDtos.GateBlockDto;
import com.aerohub.modules.gate.dto.GateDtos.UpsertGateBlockRequest;
import com.aerohub.modules.gate.entity.GateAssignment;
import com.aerohub.modules.gate.repository.GateAssignmentRepository;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GateService {

    private static final List<String> CONCOURSE_A_GATES = List.of(
            "A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A10", "A11", "A12"
    );
    private static final DateTimeFormatter UTC_FMT = DateTimeFormatter.ofPattern("HH:mm:ss");

    private final GateAssignmentRepository assignmentRepository;
    private final FlightRepository flightRepository;
    private final AuditLogRepository auditLogRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public GateService(
            GateAssignmentRepository assignmentRepository,
            FlightRepository flightRepository,
            AuditLogRepository auditLogRepository,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.assignmentRepository = assignmentRepository;
        this.flightRepository = flightRepository;
        this.auditLogRepository = auditLogRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional(readOnly = true)
    public List<GateBlockDto> listTimelineBlocks() {
        return assignmentRepository.findAllByOrderByGateCodeAscStartHourAsc()
                .stream()
                .map(GateService::toDto)
                .toList();
    }

    @Transactional
    public GateBlockDto createBlock(UpsertGateBlockRequest req) {
        double start = Math.max(0, Math.min(22, req.startHour()));
        double end = Math.max(start + 1, Math.min(24, req.endHour()));
        GateAssignment saved = assignmentRepository.save(new GateAssignment(
                req.gate().trim().toUpperCase(),
                req.label().trim().toUpperCase(),
                start,
                end,
                req.tone()
        ));
        syncFlightFromGateBlock(saved);
        recordAudit("Admin_SarahK", "Assigned " + saved.getFlightLabel() + " to Gate " + saved.getGateCode());
        broadcastTimeline();
        return toDto(saved);
    }

    @Transactional
    public GateBlockDto updateBlock(Long id, UpsertGateBlockRequest req) {
        GateAssignment block = assignmentRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Gate block not found: " + id));
        double start = Math.max(0, Math.min(22, req.startHour()));
        double end = Math.max(start + 1, Math.min(24, req.endHour()));
        block.setGateCode(req.gate().trim().toUpperCase());
        block.setFlightLabel(req.label().trim());
        block.setStartHour(start);
        block.setEndHour(end);
        block.setTone(req.tone());
        GateAssignment saved = assignmentRepository.save(block);
        syncFlightFromGateBlock(saved);
        recordAudit("Admin_SarahK", "Updated " + saved.getFlightLabel() + " on Gate " + saved.getGateCode());
        broadcastTimeline();
        return toDto(saved);
    }

    private void syncFlightFromGateBlock(GateAssignment g) {
        String raw = g.getFlightLabel().trim();
        String[] parts = raw.split("[·\\-]");
        String flightNumber = parts[0].trim().toUpperCase();
        if (flightNumber.isBlank()) return;
        String destCode = parts.length > 1 && !parts[1].trim().isBlank() ? parts[1].trim().toUpperCase() : "INTL";

        int hrs = (int) Math.floor(g.getStartHour());
        int mins = (int) Math.round((g.getStartHour() - hrs) * 60);
        String timeStr = String.format("%02d:%02d", hrs, mins);
        String status = "delay".equalsIgnoreCase(g.getTone()) ? "DELAYED" : "ON TIME";

        Flight flight = flightRepository.findByFlightNumberIgnoreCase(flightNumber).orElseGet(() -> {
            Flight f = new Flight();
            f.setFlightNumber(flightNumber);
            f.setAirline("AeroHub Partner");
            f.setOrigin("Zurich (ZRH)");
            f.setDestination(destCode);
            f.setRouteCode("ZRH → " + destCode);
            f.setDirection("DEPARTURE");
            f.setStdTime(timeStr);
            f.setTerminal(g.getGateCode().startsWith("A") ? "T1" : "T2");
            f.setCounterRange("C10-14");
            f.setAircraftModel("Airbus A350-900");
            f.setTurnaroundStage(1);
            f.setLoadPct(72);
            f.setSubscribedPassengers(140);
            f.setOpsNote("Scheduled via Admin Gate Control (" + g.getGateCode() + ").");
            return f;
        });

        flight.setGateCode(g.getGateCode());
        flight.setEtdTime(timeStr);
        flight.setStatus(status);
        Flight savedFlight = flightRepository.save(flight);
        messagingTemplate.convertAndSend("/topic/flights", FlightService.toDto(savedFlight));
    }

    @Transactional
    public void deleteBlock(Long id) {
        GateAssignment block = assignmentRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Gate block not found: " + id));
        assignmentRepository.delete(block);
        recordAudit("Admin_SarahK", "Removed " + block.getFlightLabel() + " from Gate " + block.getGateCode());
        broadcastTimeline();
    }

    @Transactional
    public List<GateBlockDto> autoResolveConflicts() {
        List<GateAssignment> all = new ArrayList<>(assignmentRepository.findAllByOrderByGateCodeAscStartHourAsc());
        List<String> moves = new ArrayList<>();

        for (int i = 0; i < all.size(); i++) {
            for (int j = i + 1; j < all.size(); j++) {
                GateAssignment a = all.get(i);
                GateAssignment b = all.get(j);
                if (overlaps(a, b)) {
                    for (String candidateGate : CONCOURSE_A_GATES) {
                        boolean free = all.stream().noneMatch(other ->
                                !other.getId().equals(b.getId())
                                        && other.getGateCode().equals(candidateGate)
                                        && b.getStartHour() < other.getEndHour()
                                        && other.getStartHour() < b.getEndHour()
                        );
                        if (free) {
                            String prev = b.getGateCode();
                            b.setGateCode(candidateGate);
                            assignmentRepository.save(b);
                            moves.add(b.getFlightLabel() + " (" + prev + " -> " + candidateGate + ")");
                            break;
                        }
                    }
                }
            }
        }

        if (!moves.isEmpty()) {
            recordAudit("Sys_AutoClear", "Auto-cleared gate conflicts: " + String.join(", ", moves));
            broadcastTimeline();
        }
        return all.stream().map(GateService::toDto).toList();
    }

    private boolean overlaps(GateAssignment a, GateAssignment b) {
        return a.getGateCode().equals(b.getGateCode())
                && !a.getId().equals(b.getId())
                && a.getStartHour() < b.getEndHour()
                && b.getStartHour() < a.getEndHour();
    }

    private void broadcastTimeline() {
        messagingTemplate.convertAndSend("/topic/gates", listTimelineBlocks());
    }

    private void recordAudit(String actor, String action) {
        AuditLog log = auditLogRepository.save(new AuditLog(
                LocalTime.now(ZoneOffset.UTC).format(UTC_FMT),
                actor,
                action,
                "Gate Assignment",
                "10.42.18.104",
                "SUCCESS"
        ));
        messagingTemplate.convertAndSend("/topic/audit", log);
    }

    public static GateBlockDto toDto(GateAssignment g) {
        return new GateBlockDto(g.getId(), g.getGateCode(), g.getFlightLabel(), g.getStartHour(), g.getEndHour(), g.getTone());
    }
}
