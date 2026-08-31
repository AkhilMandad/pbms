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

import com.pbms.dto.DrugRequest;
import com.pbms.dto.DrugResponse;
import com.pbms.entity.Drug;
import com.pbms.repository.DrugRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/drugs")
public class DrugsController {

    private final DrugRepository drugRepository;

    public DrugsController(DrugRepository drugRepository) {
        this.drugRepository = drugRepository;
    }

    @GetMapping
    public List<DrugResponse> list() {
        return drugRepository.findAll().stream().map(DrugResponse::from).toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<DrugResponse> get(@PathVariable Long id) {
        return drugRepository.findById(id)
                .map(DrugResponse::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<DrugResponse> create(@Valid @RequestBody DrugRequest request) {
        Drug drug = new Drug();
        applyRequest(drug, request);
        drugRepository.save(drug);
        return ResponseEntity.status(HttpStatus.CREATED).body(DrugResponse.from(drug));
    }

    @PutMapping("/{id}")
    public ResponseEntity<DrugResponse> update(@PathVariable Long id, @Valid @RequestBody DrugRequest request) {
        return drugRepository.findById(id)
                .map(drug -> {
                    applyRequest(drug, request);
                    drugRepository.save(drug);
                    return ResponseEntity.ok(DrugResponse.from(drug));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!drugRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        drugRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void applyRequest(Drug drug, DrugRequest request) {
        drug.setName(request.name());
        drug.setGenericName(request.genericName());
        drug.setBrandName(request.brandName());
        drug.setCategory(request.category());
        drug.setDosage(request.dosage());
        drug.setFormularyTier(request.formularyTier());
        drug.setStatus(request.status());
    }
}
