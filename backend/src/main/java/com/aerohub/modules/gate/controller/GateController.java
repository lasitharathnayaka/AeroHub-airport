package com.aerohub.modules.gate.controller;

import com.aerohub.common.ApiResponse;
import com.aerohub.modules.gate.dto.GateDtos.GateBlockDto;
import com.aerohub.modules.gate.dto.GateDtos.UpsertGateBlockRequest;
import com.aerohub.modules.gate.service.GateService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/gates")
public class GateController {

    private final GateService gateService;

    public GateController(GateService gateService) {
        this.gateService = gateService;
    }

    @GetMapping("/timeline")
    public ApiResponse<List<GateBlockDto>> getTimeline() {
        return ApiResponse.ok(gateService.listTimelineBlocks());
    }

    @PostMapping("/assignments")
    public ApiResponse<GateBlockDto> createBlock(@Valid @RequestBody UpsertGateBlockRequest request) {
        return ApiResponse.ok("Flight assigned to gate", gateService.createBlock(request));
    }

    @PutMapping("/assignments/{id}")
    public ApiResponse<GateBlockDto> updateBlock(
            @PathVariable Long id,
            @Valid @RequestBody UpsertGateBlockRequest request
    ) {
        return ApiResponse.ok("Gate assignment updated", gateService.updateBlock(id, request));
    }

    @DeleteMapping("/assignments/{id}")
    public ApiResponse<Void> deleteBlock(@PathVariable Long id) {
        gateService.deleteBlock(id);
        return ApiResponse.ok("Gate assignment removed", null);
    }

    @PostMapping("/auto-resolve")
    public ApiResponse<List<GateBlockDto>> autoResolve() {
        return ApiResponse.ok("Conflicts resolved", gateService.autoResolveConflicts());
    }
}
