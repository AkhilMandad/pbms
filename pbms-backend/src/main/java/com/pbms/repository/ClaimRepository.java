package com.pbms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pbms.entity.Claim;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
}
