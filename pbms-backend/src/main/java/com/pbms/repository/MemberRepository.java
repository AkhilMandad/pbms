package com.pbms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pbms.entity.Member;

public interface MemberRepository extends JpaRepository<Member, Long> {
}
