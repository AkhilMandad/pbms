package com.pbms.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record PharmacyRequest(

        @NotBlank(message = "pharmacy name is required")
        String name,

        @NotBlank(message = "NPI is required")
        String npi,

        @NotBlank(message = "address is required")
        String address,

        @NotBlank(message = "phone is required")
        String phone,

        @NotBlank(message = "status is required")
        @Pattern(regexp = "Active|Inactive", message = "status must be Active or Inactive")
        String status) {
}
