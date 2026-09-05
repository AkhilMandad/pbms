package com.pbms.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.pbms.entity.Claim;

public record ClaimResponse(
        String id,
        String claimId,
        String memberId,
        String memberName,
        String pharmacyId,
        String drugName,
        String prescriptionNumber,
        Integer quantity,
        Integer daysSupply,
        LocalDate prescriptionDate,
        BigDecimal claimAmount,
        String status,
        List<String> reasons,
        LocalDateTime submittedAt) {

    public static ClaimResponse from(Claim claim) {
        return new ClaimResponse(
                String.valueOf(claim.getId()),
                claim.getClaimId(),
                claim.getMemberId(),
                claim.getMemberName(),
                claim.getPharmacyId(),
                claim.getDrugName(),
                claim.getPrescriptionNumber(),
                claim.getQuantity(),
                claim.getDaysSupply(),
                claim.getPrescriptionDate(),
                claim.getClaimAmount(),
                claim.getStatus(),
                claim.getReasons(),
                claim.getSubmittedAt());
    }
}
