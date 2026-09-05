package com.pbms.dto;

import com.pbms.entity.Pharmacy;

public record PharmacyResponse(
        String id,
        String name,
        String npi,
        String address,
        String phone,
        String status) {

    public static PharmacyResponse from(Pharmacy pharmacy) {
        return new PharmacyResponse(
                String.valueOf(pharmacy.getId()),
                pharmacy.getName(),
                pharmacy.getNpi(),
                pharmacy.getAddress(),
                pharmacy.getPhone(),
                pharmacy.getStatus());
    }
}
