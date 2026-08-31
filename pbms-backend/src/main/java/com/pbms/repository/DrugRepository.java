package com.pbms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pbms.entity.Drug;

public interface DrugRepository extends JpaRepository<Drug, Long> {
}
