package com.pbms.dto;

import com.pbms.entity.Drug;

public record DrugResponse(
        String id,
        String name,
        String genericName,
        String brandName,
        String category,
        String dosage,
        String formularyTier,
        String status) {

    public static DrugResponse from(Drug drug) {
        return new DrugResponse(
                String.valueOf(drug.getId()),
                drug.getName(),
                drug.getGenericName(),
                drug.getBrandName(),
                drug.getCategory(),
                drug.getDosage(),
                drug.getFormularyTier(),
                drug.getStatus());
    }
}
