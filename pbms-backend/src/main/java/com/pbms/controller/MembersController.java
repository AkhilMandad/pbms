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

import com.pbms.dto.MemberRequest;
import com.pbms.dto.MemberResponse;
import com.pbms.entity.Member;
import com.pbms.repository.MemberRepository;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/members")
public class MembersController {

    private final MemberRepository memberRepository;

    public MembersController(MemberRepository memberRepository) {
        this.memberRepository = memberRepository;
    }

    @GetMapping
    public List<MemberResponse> list() {
        return memberRepository.findAll().stream().map(MemberResponse::from).toList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<MemberResponse> get(@PathVariable Long id) {
        return memberRepository.findById(id)
                .map(MemberResponse::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<MemberResponse> create(@Valid @RequestBody MemberRequest request) {
        Member member = new Member();
        applyRequest(member, request);
        memberRepository.save(member);
        return ResponseEntity.status(HttpStatus.CREATED).body(MemberResponse.from(member));
    }

    @PutMapping("/{id}")
    public ResponseEntity<MemberResponse> update(@PathVariable Long id, @Valid @RequestBody MemberRequest request) {
        return memberRepository.findById(id)
                .map(member -> {
                    applyRequest(member, request);
                    memberRepository.save(member);
                    return ResponseEntity.ok(MemberResponse.from(member));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!memberRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        memberRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void applyRequest(Member member, MemberRequest request) {
        member.setName(request.name());
        member.setDateOfBirth(request.dateOfBirth());
        member.setGender(request.gender());
        member.setPlan(request.plan());
        member.setStatus(request.status());
    }
}
