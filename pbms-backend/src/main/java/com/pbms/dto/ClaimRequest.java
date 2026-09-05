package com.pbms.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record ClaimRequest(

        @NotBlank(message = "claim ID is required")
        String claimId,

        @NotBlank(message = "member ID is required")
        String memberId,

        @NotBlank(message = "member name is required")
        String memberName,

        @NotBlank(message = "pharmacy ID is required")
        String pharmacyId,

        @NotBlank(message = "drug name is required")
        String drugName,

        @NotBlank(message = "prescription number is required")
        String prescriptionNumber,

        @NotNull(message = "quantity is required")
        @Positive(message = "quantity must be greater than zero")
        Integer quantity,

        @NotNull(message = "days supply is required")
        @Positive(message = "days supply must be greater than zero")
        Integer daysSupply,

        @NotNull(message = "prescription date is required")
        LocalDate prescriptionDate,

        @NotNull(message = "claim amount is required")
        @Positive(message = "claim amount must be greater than zero")
        BigDecimal claimAmount) {
}
