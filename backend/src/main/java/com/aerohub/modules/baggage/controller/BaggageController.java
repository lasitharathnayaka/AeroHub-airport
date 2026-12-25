package com.aerohub.modules.baggage.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.baggage.dto.BaggageDtos.BaggageTrackDto;
import com.aerohub.modules.baggage.dto.BaggageDtos.IssueBagTagRequest;
import com.aerohub.modules.baggage.service.BaggageService;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class BaggageController {

    private final BaggageService baggageService;

    public BaggageController(BaggageService baggageService) {
        this.baggageService = baggageService;
    }

    @GetMapping("/api/baggage/my")
    public ApiResponse<List<BaggageTrackDto>> myBags(
            @RequestParam(required = false) String email,
            Authentication authentication
    ) {
        String effectiveEmail = (email != null && !email.isBlank())
                ? email
                : (authentication != null ? authentication.getName() : null);
        return ApiResponse.ok(baggageService.getBagsForEmail(effectiveEmail));
    }

    @GetMapping("/api/baggage/{tagOrPnr}")
    public ApiResponse<BaggageTrackDto> track(@PathVariable String tagOrPnr) {
        return ApiResponse.ok(baggageService.trackByTagOrPnr(tagOrPnr));
    }

    @PostMapping("/api/baggage/{tagOrPnr}/advance")
    public ApiResponse<BaggageTrackDto> advanceStage(@PathVariable String tagOrPnr) {
        return ApiResponse.ok("RFID checkpoint scanned", baggageService.advanceStage(tagOrPnr));
    }

    @PostMapping("/api/staff/baggage")
    public ApiResponse<BaggageTrackDto> issueBagTag(@RequestBody IssueBagTagRequest request) {
        return ApiResponse.ok("RFID Bag Tag issued", baggageService.issueBagTag(request));
    }
}
