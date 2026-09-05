package com.pbms.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pbms.dto.PharmacyRequest;
import com.pbms.dto.PharmacyResponse;
import com.pbms.entity.Pharmacy;
import com.pbms.repository.PharmacyRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/pharmacies")
public class PharmaciesController {

    private final PharmacyRepository pharmacyRepository;

    public PharmaciesController(PharmacyRepository pharmacyRepository) {
        this.pharmacyRepository = pharmacyRepository;
    }

    @GetMapping
    public List<PharmacyResponse> list() {
        return pharmacyRepository.findAll().stream().map(PharmacyResponse::from).toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PharmacyResponse> get(@PathVariable Long id) {
        return pharmacyRepository.findById(id)
                .map(PharmacyResponse::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<PharmacyResponse> create(@Valid @RequestBody PharmacyRequest request) {
        Pharmacy pharmacy = new Pharmacy();
        applyRequest(pharmacy, request);
        pharmacyRepository.save(pharmacy);
        return ResponseEntity.status(HttpStatus.CREATED).body(PharmacyResponse.from(pharmacy));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PharmacyResponse> update(@PathVariable Long id, @Valid @RequestBody PharmacyRequest request) {
        return pharmacyRepository.findById(id)
                .map(pharmacy -> {
                    applyRequest(pharmacy, request);
                    pharmacyRepository.save(pharmacy);
                    return ResponseEntity.ok(PharmacyResponse.from(pharmacy));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!pharmacyRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        pharmacyRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void applyRequest(Pharmacy pharmacy, PharmacyRequest request) {
        pharmacy.setName(request.name());
        pharmacy.setNpi(request.npi());
        pharmacy.setAddress(request.address());
        pharmacy.setPhone(request.phone());
        pharmacy.setStatus(request.status());
    }
}
