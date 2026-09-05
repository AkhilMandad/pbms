package com.pbms.controller;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pbms.dto.ClaimRequest;
import com.pbms.dto.ClaimResponse;
import com.pbms.entity.Claim;
import com.pbms.entity.Drug;
import com.pbms.entity.Member;
import com.pbms.repository.ClaimRepository;
import com.pbms.repository.DrugRepository;
import com.pbms.repository.MemberRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/claims")
public class ClaimsController {

    private static final int MAX_DAYS_SUPPLY = 90;
    private static final BigDecimal REVIEW_AMOUNT_THRESHOLD = new BigDecimal("1000");
    private static final String REVIEW_TIER = "Tier 4";

    private final ClaimRepository claimRepository;
    private final MemberRepository memberRepository;
    private final DrugRepository drugRepository;

    public ClaimsController(ClaimRepository claimRepository, MemberRepository memberRepository,
            DrugRepository drugRepository) {
        this.claimRepository = claimRepository;
        this.memberRepository = memberRepository;
        this.drugRepository = drugRepository;
    }

    @GetMapping
    public List<ClaimResponse> list() {
        return claimRepository.findAll().stream()
                .sorted(Comparator.comparing(Claim::getSubmittedAt).reversed())
                .map(ClaimResponse::from)
                .toList();
    }

    @PostMapping
    public ResponseEntity<ClaimResponse> submit(@Valid @RequestBody ClaimRequest request) {
        Adjudication adjudication = adjudicate(request);

        Claim claim = new Claim();
        applyRequest(claim, request);
        claim.setStatus(adjudication.status());
        claim.setReasons(adjudication.reasons());
        claim.setSubmittedAt(LocalDateTime.now());
        claimRepository.save(claim);

        return ResponseEntity.status(HttpStatus.CREATED).body(ClaimResponse.from(claim));
    }

    private record Adjudication(String status, List<String> reasons) {
    }

    // Adjudication rules, in priority order:
    // 1. Hard failures (member missing/inactive/mismatched, drug missing/inactive,
    //    days supply over the plan limit, a future prescription date) reject the
    //    claim outright.
    // 2. Otherwise, Tier 4 specialty drugs and high-dollar claims need a human to
    //    sign off, so the claim is left pending review rather than auto-approved.
    // 3. Anything left clears every rule and is approved.
    private Adjudication adjudicate(ClaimRequest request) {
        List<String> rejectReasons = new ArrayList<>();
        List<String> reviewReasons = new ArrayList<>();

        Optional<Member> member = parseId(request.memberId()).flatMap(memberRepository::findById);
        if (member.isEmpty()) {
            rejectReasons.add("Member ID " + request.memberId() + " was not found");
        } else if (!"Active".equalsIgnoreCase(member.get().getStatus())) {
            rejectReasons.add("Member is not active");
        } else if (!member.get().getName().trim().equalsIgnoreCase(request.memberName().trim())) {
            rejectReasons.add("Member ID and member name do not match records");
        }

        List<Drug> matchingDrugs = drugRepository.findAll().stream()
                .filter(drug -> matchesDrugName(drug, request.drugName()))
                .toList();
        List<Drug> activeDrugs = matchingDrugs.stream()
                .filter(drug -> "Active".equalsIgnoreCase(drug.getStatus()))
                .toList();
        if (matchingDrugs.isEmpty()) {
            rejectReasons.add("Drug \"" + request.drugName() + "\" was not found in the formulary");
        } else if (activeDrugs.isEmpty()) {
            rejectReasons.add("Drug is not active in the formulary");
        } else if (activeDrugs.stream().anyMatch(drug -> REVIEW_TIER.equalsIgnoreCase(drug.getFormularyTier()))) {
            reviewReasons.add(REVIEW_TIER + " specialty drugs require prior authorization");
        }

        if (request.daysSupply() > MAX_DAYS_SUPPLY) {
            rejectReasons.add("Days supply exceeds the " + MAX_DAYS_SUPPLY + "-day limit");
        }

        if (request.prescriptionDate().isAfter(LocalDate.now())) {
            rejectReasons.add("Prescription date cannot be in the future");
        }

        if (request.claimAmount().compareTo(REVIEW_AMOUNT_THRESHOLD) > 0) {
            reviewReasons.add("Claim amount exceeds $" + REVIEW_AMOUNT_THRESHOLD + " and requires manual review");
        }

        if (!rejectReasons.isEmpty()) {
            return new Adjudication("REJECTED", rejectReasons);
        }
        if (!reviewReasons.isEmpty()) {
            return new Adjudication("PENDING", reviewReasons);
        }
        return new Adjudication("APPROVED", List.of());
    }

    private boolean matchesDrugName(Drug drug, String name) {
        String query = name.trim();
        return drug.getName().equalsIgnoreCase(query)
                || drug.getBrandName().equalsIgnoreCase(query)
                || drug.getGenericName().equalsIgnoreCase(query);
    }

    private Optional<Long> parseId(String value) {
        try {
            return Optional.of(Long.valueOf(value.trim()));
        } catch (NumberFormatException e) {
            return Optional.empty();
        }
    }

    private void applyRequest(Claim claim, ClaimRequest request) {
        claim.setClaimId(request.claimId());
        claim.setMemberId(request.memberId());
        claim.setMemberName(request.memberName());
        claim.setPharmacyId(request.pharmacyId());
        claim.setDrugName(request.drugName());
        claim.setPrescriptionNumber(request.prescriptionNumber());
        claim.setQuantity(request.quantity());
        claim.setDaysSupply(request.daysSupply());
        claim.setPrescriptionDate(request.prescriptionDate());
        claim.setClaimAmount(request.claimAmount());
    }
}
