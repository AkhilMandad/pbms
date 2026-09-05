package com.pbms.dto;

import com.pbms.entity.User;

public record UserResponse(
        String id,
        String username,
        String fullName,
        String email,
        String role) {

    public static UserResponse from(User user) {
        return new UserResponse(
                String.valueOf(user.getId()),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getRole());
    }
}
