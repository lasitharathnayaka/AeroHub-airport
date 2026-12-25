package com.aerohub.modules.alert.service;

import com.aerohub.modules.alert.dto.AlertDtos.AlertDto;
import com.aerohub.modules.alert.dto.AlertDtos.AlertPreferenceDto;
import com.aerohub.modules.alert.dto.AlertDtos.BroadcastAlertRequest;
import com.aerohub.modules.alert.entity.Alert;
import com.aerohub.modules.alert.entity.AlertSubscription;
import com.aerohub.modules.alert.repository.AlertRepository;
import com.aerohub.modules.alert.repository.AlertSubscriptionRepository;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AlertService {

    private static final DateTimeFormatter CET_FMT = DateTimeFormatter.ofPattern("HH:mm 'CET'");

    private final AlertRepository alertRepository;
    private final AlertSubscriptionRepository subscriptionRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public AlertService(
            AlertRepository alertRepository,
            AlertSubscriptionRepository subscriptionRepository,
            SimpMessagingTemplate messagingTemplate
    ) {
        this.alertRepository = alertRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.messagingTemplate = messagingTemplate;
    }

    @Transactional(readOnly = true)
    public List<AlertDto> listAlerts() {
        return alertRepository.findTop50ByOrderByIdDesc()
                .stream()
                .map(AlertService::toDto)
                .toList();
    }

    @Transactional
    public AlertDto broadcast(BroadcastAlertRequest req) {
        String cetNow = LocalTime.now(ZoneOffset.ofHours(1)).format(CET_FMT);
        Alert saved = alertRepository.save(new Alert(
                req.title().trim(),
                req.message().trim(),
                req.category().trim().toLowerCase(),
                req.flightCode() != null ? req.flightCode().trim() : null,
                cetNow
        ));
        AlertDto dto = toDto(saved);
        messagingTemplate.convertAndSend("/topic/alerts", dto);
        return dto;
    }

    @Transactional
    public void deleteAlert(Long id) {
        alertRepository.deleteById(id);
    }

    @Transactional
    public void clearAllAlerts() {
        alertRepository.deleteAll();
    }

    @Transactional
    public AlertPreferenceDto savePreferences(String userEmail, AlertPreferenceDto dto) {
        String email = (userEmail == null || userEmail.isBlank()) ? "elena.vance@aerohub.aero" : userEmail.trim();
        AlertSubscription sub = subscriptionRepository
                .findByUserEmailIgnoreCaseAndChannelTabIgnoreCase(email, dto.channelTab())
                .orElseGet(() -> {
                    AlertSubscription s = new AlertSubscription();
                    s.setUserEmail(email);
                    s.setChannelTab(dto.channelTab());
                    return s;
                });
        sub.setGateAlerts(dto.gate());
        sub.setDelayAlerts(dto.delay());
        sub.setBoardingAlerts(dto.boarding());
        sub.setBaggageAlerts(dto.baggage());
        AlertSubscription saved = subscriptionRepository.save(sub);
        return new AlertPreferenceDto(
                saved.getChannelTab(),
                saved.isGateAlerts(),
                saved.isDelayAlerts(),
                saved.isBoardingAlerts(),
                saved.isBaggageAlerts()
        );
    }

    public static AlertDto toDto(Alert a) {
        return new AlertDto(a.getId(), a.getTitle(), a.getMessage(), a.getCategory(), a.getFlightCode(), a.getTimeLabel());
    }
}
