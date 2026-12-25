package com.aerohub.modules.admin.service;

import com.aerohub.modules.admin.dto.AdminDtos.AircraftDto;
import com.aerohub.modules.admin.dto.AdminDtos.AuditEventDto;
import com.aerohub.modules.admin.dto.AdminDtos.CreateAuditEventRequest;
import com.aerohub.modules.admin.dto.AdminDtos.StaffMemberDto;
import com.aerohub.modules.admin.dto.AdminDtos.SystemSettingsDto;
import com.aerohub.modules.admin.dto.AdminDtos.UpdateCapacitiesRequest;
import com.aerohub.modules.admin.dto.AdminDtos.UpsertAircraftRequest;
import com.aerohub.modules.admin.dto.AdminDtos.UpsertStaffRequest;
import com.aerohub.modules.admin.entity.Aircraft;
import com.aerohub.modules.admin.entity.AuditLog;
import com.aerohub.modules.admin.entity.SystemSetting;
import com.aerohub.modules.admin.repository.AircraftRepository;
import com.aerohub.modules.admin.repository.AuditLogRepository;
import com.aerohub.modules.admin.repository.SystemSettingRepository;
import com.aerohub.modules.auth.entity.User;
import com.aerohub.modules.auth.repository.UserRepository;
import com.aerohub.modules.flight.entity.Flight;
import com.aerohub.modules.flight.repository.FlightRepository;
import com.aerohub.modules.flight.service.FlightService;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.UUID;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private static final DateTimeFormatter UTC_FMT = DateTimeFormatter.ofPattern("HH:mm:ss");

    private final AircraftRepository aircraftRepository;
    private final FlightRepository flightRepository;
    private final UserRepository userRepository;
    private final AuditLogRepository auditLogRepository;
    private final SystemSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;
    private final SimpMessagingTemplate messagingTemplate;

    public AdminService(
            AircraftRepository aircraftRepository,
            FlightRepository flightRepository,
            UserRepository userRepository,
            AuditLogRepository auditLogRepository,
            SystemSettingRepository settingRepository,
            PasswordEncoder passwordEncoder,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.aircraftRepository = aircraftRepository;
        this.flightRepository = flightRepository;
        this.userRepository = userRepository;
        this.auditLogRepository = auditLogRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
        this.messagingTemplate = messagingTemplate;
    }

    // ---- Fleet / Aircraft CRUD ----

    @Transactional(readOnly = true)
    public List<AircraftDto> listAircraft() {
        return aircraftRepository.findAllByOrderByIdDesc()
                .stream()
                .map(AdminService::toAircraftDto)
                .toList();
    }

    @Transactional
    public AircraftDto createAircraft(UpsertAircraftRequest req) {
        String reg = req.registration().trim().toUpperCase();
        if (aircraftRepository.existsByRegistrationIgnoreCase(reg)) {
            throw new IllegalArgumentException("Aircraft registration already exists: " + reg);
        }
        Aircraft ac = new Aircraft();
        applyAircraftFields(ac, req, reg);
        Aircraft saved = aircraftRepository.save(ac);
        syncFlightFromAircraft(saved, req.destination(), req.departureTime());
        recordAudit("Admin_SarahK", "Registered new aircraft " + reg + " (" + saved.getModel() + ")", "Fleet Registry", "SUCCESS");
        return toAircraftDto(saved);
    }

    @Transactional
    public AircraftDto updateAircraft(Long id, UpsertAircraftRequest req) {
        Aircraft ac = aircraftRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Aircraft not found: " + id));
        String reg = req.registration().trim().toUpperCase();
        applyAircraftFields(ac, req, reg);
        Aircraft saved = aircraftRepository.save(ac);
        syncFlightFromAircraft(saved, req.destination(), req.departureTime());
        recordAudit("Admin_SarahK", "Updated aircraft " + reg + " (Gate " + saved.getAssignedGate() + ")", "Fleet Registry", "SUCCESS");
        return toAircraftDto(saved);
    }

    private void syncFlightFromAircraft(Aircraft ac, String rawDestination, String rawDepartureTime) {
        String flt = ac.getCurrentFlight();
        if (flt == null || flt.isBlank() || "—".equals(flt) || "-".equals(flt)) return;
        String flightNumber = flt.trim().toUpperCase();

        String dest = (rawDestination != null && !rawDestination.isBlank())
                ? rawDestination.trim()
                : null;
        String depTime = (rawDepartureTime != null && !rawDepartureTime.isBlank())
                ? rawDepartureTime.trim()
                : null;

        String iataCode = extractIataCode(dest);
        String gate = ac.getAssignedGate() != null ? ac.getAssignedGate().trim().toUpperCase() : "A10";
        String terminal = gate.startsWith("E") ? "T3" : gate.startsWith("B") ? "T2" : "T1";

        Flight flight = flightRepository.findByFlightNumberIgnoreCase(flightNumber).orElseGet(() -> {
            Flight f = new Flight();
            f.setFlightNumber(flightNumber);
            f.setOrigin("Zurich (ZRH)");
            f.setDestination(dest != null ? dest : "London Heathrow (LHR)");
            f.setRouteCode("ZRH → " + (iataCode != null ? iataCode : "LHR"));
            f.setDirection("DEPARTURE");
            f.setStdTime(depTime != null ? depTime : "16:30");
            f.setEtdTime(depTime != null ? depTime : "16:30");
            f.setTerminal(terminal);
            f.setCounterRange("C12-16");
            f.setTurnaroundStage(1);
            f.setLoadPct(68);
            f.setSubscribedPassengers(120);
            f.setOpsNote("Aircraft " + ac.getRegistration() + " assigned at Gate " + gate + ".");
            return f;
        });

        flight.setAirline(ac.getAirline());
        flight.setAircraftModel(ac.getModel());
        flight.setGateCode(gate);
        flight.setTerminal(terminal);
        if (dest != null) {
            flight.setDestination(dest);
            flight.setRouteCode("ZRH → " + (iataCode != null ? iataCode : "INTL"));
        }
        if (depTime != null) {
            flight.setStdTime(depTime);
            flight.setEtdTime(depTime);
        }
        flight.setStatus("BOARDING".equalsIgnoreCase(ac.getStatus()) ? "BOARDING" : "ON TIME");
        Flight savedFlight = flightRepository.save(flight);
        messagingTemplate.convertAndSend("/topic/flights", FlightService.toDto(savedFlight));
    }

    private static String extractIataCode(String destination) {
        if (destination == null || destination.isBlank()) return null;
        int open = destination.lastIndexOf('(');
        int close = destination.lastIndexOf(')');
        if (open >= 0 && close > open + 1) {
            String inside = destination.substring(open + 1, close).trim().toUpperCase();
            if (inside.length() >= 2 && inside.length() <= 4) {
                return inside;
            }
        }
        String letters = destination.replaceAll("[^A-Za-z]", "").toUpperCase();
        return letters.length() >= 3 ? letters.substring(0, 3) : (letters.isEmpty() ? null : letters);
    }

    @Transactional
    public void deleteAircraft(Long id) {
        Aircraft ac = aircraftRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Aircraft not found: " + id));
        aircraftRepository.delete(ac);
        recordAudit("Admin_SarahK", "Removed aircraft " + ac.getRegistration() + " from registry", "Fleet Registry", "WARNING");
    }

    private void applyAircraftFields(Aircraft ac, UpsertAircraftRequest req, String reg) {
        ac.setRegistration(reg);
        ac.setAirline(req.airline().trim());
        ac.setModel(req.model().trim());
        ac.setCapacity(req.capacity() > 0 ? req.capacity() : 250);
        ac.setAssignedGate(req.assignedGate() != null && !req.assignedGate().isBlank() ? req.assignedGate().trim() : "A10");
        ac.setCurrentFlight(req.currentFlight() != null && !req.currentFlight().isBlank() ? req.currentFlight().trim().toUpperCase() : "—");
        ac.setStatus(req.status().trim().toUpperCase());
        ac.setImageUrl(req.imageUrl() != null && !req.imageUrl().isBlank() ? req.imageUrl().trim() : "/images/boeing-787-9.jpg");
    }

    // ---- Staff Directory CRUD ----

    @Transactional(readOnly = true)
    public List<StaffMemberDto> listStaff() {
        return userRepository.findByRoleNotOrderByIdDesc("PASSENGER")
                .stream()
                .map(AdminService::toStaffDto)
                .toList();
    }

    @Transactional
    public StaffMemberDto createStaff(UpsertStaffRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Staff email already exists: " + email);
        }
        String rawPw = (req.password() != null && !req.password().isBlank()) ? req.password() : "AeroHub@2026";
        User u = new User(email, passwordEncoder.encode(rawPw), req.name().trim(), req.role().trim().toUpperCase());
        u.setEmployeeId(req.employeeId().trim().toUpperCase());
        u.setAssignment(req.assignment() != null ? req.assignment().trim() : "Terminal B");
        u.setShift(req.shift() != null ? req.shift().trim() : "Alpha (06–14)");
        u.setDutyStatus(req.status() != null ? req.status().trim().toUpperCase() : "ON DUTY");
        User saved = userRepository.save(u);
        recordAudit("Admin_SarahK", "Added staff member " + saved.getFullName() + " (" + saved.getRole() + ")", "Staff RBAC", "SUCCESS");
        return toStaffDto(saved);
    }

    @Transactional
    public StaffMemberDto updateStaff(Long id, UpsertStaffRequest req) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Staff member not found: " + id));
        u.setFullName(req.name().trim());
        u.setEmail(req.email().trim().toLowerCase());
        u.setEmployeeId(req.employeeId().trim().toUpperCase());
        u.setRole(req.role().trim().toUpperCase());
        if (req.assignment() != null) u.setAssignment(req.assignment().trim());
        if (req.shift() != null) u.setShift(req.shift().trim());
        if (req.status() != null) u.setDutyStatus(req.status().trim().toUpperCase());
        if (req.password() != null && !req.password().isBlank()) {
            u.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        User saved = userRepository.save(u);
        recordAudit("Admin_SarahK", "Updated staff profile for " + saved.getFullName() + " (" + saved.getRole() + ")", "Staff RBAC", "SUCCESS");
        return toStaffDto(saved);
    }

    @Transactional
    public StaffMemberDto toggleStaffDuty(Long id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Staff member not found: " + id));
        String next = "ON DUTY".equalsIgnoreCase(u.getDutyStatus()) ? "OFF DUTY" : "ON DUTY";
        u.setDutyStatus(next);
        User saved = userRepository.save(u);
        recordAudit("Admin_SarahK", "Set " + saved.getFullName() + " duty status to " + next, "Staff RBAC", "SUCCESS");
        return toStaffDto(saved);
    }

    @Transactional
    public void deleteStaff(Long id) {
        User u = userRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Staff member not found: " + id));
        userRepository.delete(u);
        recordAudit("Admin_SarahK", "Removed staff member " + u.getFullName() + " (" + u.getEmployeeId() + ")", "Staff RBAC", "WARNING");
    }

    // ---- Audit Logs & System Settings ----

    @Transactional(readOnly = true)
    public List<AuditEventDto> listAuditLogs() {
        return auditLogRepository.findTop100ByOrderByIdDesc()
                .stream()
                .map(AdminService::toAuditDto)
                .toList();
    }

    @Transactional
    public AuditEventDto createAuditEvent(CreateAuditEventRequest req) {
        return recordAudit(
                req.actor() != null && !req.actor().isBlank() ? req.actor() : "Admin_SarahK",
                req.action(),
                req.resource(),
                req.status() != null && !req.status().isBlank() ? req.status().toUpperCase() : "SUCCESS"
        );
    }

    @Transactional
    public SystemSettingsDto getSettings() {
        return toSettingsDto(getOrCreateSettings());
    }

    @Transactional
    public SystemSettingsDto toggleAlertBanner() {
        SystemSetting s = getOrCreateSettings();
        boolean next = !s.isAlertBannerActive();
        s.setAlertBannerActive(next);
        SystemSetting saved = settingRepository.save(s);
        recordAudit("Admin_SarahK", next ? "Activated Crosswind Advisory banner" : "Set Crosswind Advisory standby", "Alert Banner", "SUCCESS");
        return toSettingsDto(saved);
    }

    @Transactional
    public SystemSettingsDto updateCapacities(UpdateCapacitiesRequest req) {
        SystemSetting s = getOrCreateSettings();
        s.setT1Capacity(req.t1());
        s.setT2Capacity(req.t2());
        s.setT3Capacity(req.t3());
        SystemSetting saved = settingRepository.save(s);
        recordAudit("Admin_SarahK", "Updated capacities T1:" + req.t1() + " T2:" + req.t2() + " T3:" + req.t3(), "System Config", "SUCCESS");
        return toSettingsDto(saved);
    }

    @Transactional
    public SystemSettingsDto rotatePartnerToken(String partnerId) {
        SystemSetting s = getOrCreateSettings();
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 4);
        if ("ba".equalsIgnoreCase(partnerId)) {
            s.setBaTokenMask("sk_ba_•••" + suffix);
            recordAudit("Admin_SarahK", "Rotated BA Partner API token", "API & Tokens", "SUCCESS");
        } else {
            s.setLhTokenMask("sk_lh_•••" + suffix);
            recordAudit("Admin_SarahK", "Rotated LH Partner API token", "API & Tokens", "SUCCESS");
        }
        return toSettingsDto(settingRepository.save(s));
    }

    @Transactional
    public SystemSettingsDto triggerCron(String jobKey) {
        SystemSetting s = getOrCreateSettings();
        String nowUtc = LocalTime.now(ZoneOffset.UTC).format(UTC_FMT) + " UTC";
        if ("aodb".equalsIgnoreCase(jobKey)) {
            s.setAodbLastSync(nowUtc);
            recordAudit("Admin_SarahK", "Manually triggered AODB Flight Status Sync", "System Config", "SUCCESS");
        } else {
            s.setBaggageLastPoll(nowUtc);
            recordAudit("Admin_SarahK", "Manually triggered Baggage Carousel Telemetry Poll", "System Config", "SUCCESS");
        }
        return toSettingsDto(settingRepository.save(s));
    }

    private SystemSetting getOrCreateSettings() {
        return settingRepository.findById(1L).orElseGet(() -> settingRepository.save(new SystemSetting()));
    }

    public AuditEventDto recordAudit(String actor, String action, String resource, String status) {
        AuditLog saved = auditLogRepository.save(new AuditLog(
                LocalTime.now(ZoneOffset.UTC).format(UTC_FMT),
                actor,
                action,
                resource,
                "10.42.18.104",
                status
        ));
        AuditEventDto dto = toAuditDto(saved);
        messagingTemplate.convertAndSend("/topic/audit", dto);
        return dto;
    }

    public static AircraftDto toAircraftDto(Aircraft a) {
        return new AircraftDto(
                a.getId(),
                a.getRegistration(),
                a.getAirline(),
                a.getModel(),
                a.getCapacity(),
                a.getAssignedGate(),
                a.getCurrentFlight(),
                a.getStatus(),
                a.getImageUrl()
        );
    }

    public static StaffMemberDto toStaffDto(User u) {
        return new StaffMemberDto(
                u.getId(),
                u.getEmployeeId() != null ? u.getEmployeeId() : "ZRH-" + (1000 + u.getId()),
                u.getFullName(),
                u.getEmail(),
                u.getRole(),
                u.getAssignment() != null ? u.getAssignment() : "Terminal B",
                u.getShift() != null ? u.getShift() : "Alpha (06–14)",
                u.getDutyStatus() != null ? u.getDutyStatus() : "ON DUTY"
        );
    }

    public static AuditEventDto toAuditDto(AuditLog l) {
        return new AuditEventDto(l.getId(), l.getTimeLabel(), l.getActor(), l.getAction(), l.getResource(), l.getIpAddress(), l.getStatus());
    }

    public static SystemSettingsDto toSettingsDto(SystemSetting s) {
        return new SystemSettingsDto(
                s.isAlertBannerActive(),
                s.getAlertBannerText(),
                s.getT1Capacity(),
                s.getT2Capacity(),
                s.getT3Capacity(),
                s.getBaTokenMask(),
                s.getLhTokenMask(),
                s.getAodbLastSync(),
                s.getBaggageLastPoll()
        );
    }
}
