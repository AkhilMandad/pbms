package com.pbms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pbms.entity.Pharmacy;

public interface PharmacyRepository extends JpaRepository<Pharmacy, Long> {
}
