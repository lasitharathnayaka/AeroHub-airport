package com.aerohub.modules.manifest.dto;

import jakarta.validation.constraints.NotBlank;

public final class ManifestDtos {

    private ManifestDtos() {}

    public record ReassignSeatRequest(
            @NotBlank String seatNumber,
            String cabinClass
    ) {}

    public record UpgradePassengerRequest(
            @NotBlank String newSeatNumber,
            @NotBlank String newCabinClass
    ) {}
}
