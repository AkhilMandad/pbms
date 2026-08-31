package com.pbms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record DrugRequest(

        @NotBlank(message = "drug name is required")
        String name,

        @NotBlank(message = "generic name is required")
        String genericName,

        @NotBlank(message = "brand name is required")
        String brandName,

        @NotBlank(message = "drug category is required")
        String category,

        @NotBlank(message = "dosage is required")
        String dosage,

        @NotBlank(message = "formulary tier is required")
        @Pattern(regexp = "Tier 1|Tier 2|Tier 3|Tier 4", message = "formulary tier must be Tier 1, Tier 2, Tier 3, or Tier 4")
        String formularyTier,

        @NotBlank(message = "status is required")
        @Pattern(regexp = "Active|Inactive", message = "status must be Active or Inactive")
        String status) {
}
