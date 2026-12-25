package com.aerohub.modules.manifest.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.booking.dto.BookingDtos.BookingDto;
import com.aerohub.modules.manifest.dto.ManifestDtos.ReassignSeatRequest;
import com.aerohub.modules.manifest.dto.ManifestDtos.UpgradePassengerRequest;
import com.aerohub.modules.manifest.service.ManifestService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/staff/manifest")
public class ManifestController {

    private final ManifestService manifestService;

    public ManifestController(ManifestService manifestService) {
        this.manifestService = manifestService;
    }

    @GetMapping("/{flightNumber}")
    public ApiResponse<List<BookingDto>> listManifest(@PathVariable String flightNumber) {
        return ApiResponse.ok(manifestService.getFlightManifest(flightNumber));
    }

    @PatchMapping("/{pnr}/board")
    public ApiResponse<BookingDto> markBoarded(@PathVariable String pnr) {
        return ApiResponse.ok("Passenger marked boarded", manifestService.markBoarded(pnr));
    }

    @PatchMapping("/{pnr}/seat")
    public ApiResponse<BookingDto> reassignSeat(
            @PathVariable String pnr,
            @Valid @RequestBody ReassignSeatRequest request
    ) {
        return ApiResponse.ok("Seat reassigned", manifestService.reassignSeat(pnr, request));
    }

    @PostMapping("/{pnr}/upgrade")
    public ApiResponse<BookingDto> upgrade(
            @PathVariable String pnr,
            @Valid @RequestBody UpgradePassengerRequest request
    ) {
        return ApiResponse.ok("Gate upgrade processed", manifestService.processUpgrade(pnr, request));
    }

    @PostMapping("/{pnr}/bag-tag")
    public ApiResponse<BookingDto> addBagTag(@PathVariable String pnr) {
        return ApiResponse.ok("Bag count updated", manifestService.incrementBagCount(pnr));
    }
}
