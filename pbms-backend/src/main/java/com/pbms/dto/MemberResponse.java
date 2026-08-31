package com.pbms.dto;

import java.time.LocalDate;

import com.pbms.entity.Member;

public record MemberResponse(
        String id,
        String name,
        LocalDate dateOfBirth,
        String gender,
        String plan,
        String status) {

    public static MemberResponse from(Member member) {
        return new MemberResponse(
                String.valueOf(member.getId()),
                member.getName(),
                member.getDateOfBirth(),
                member.getGender(),
                member.getPlan(),
                member.getStatus());
    }
}
