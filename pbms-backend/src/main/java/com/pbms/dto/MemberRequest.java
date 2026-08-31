package com.pbms.dto;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public record MemberRequest(

        @NotBlank(message = "name is required")
        String name,

        @NotNull(message = "date of birth is required")
        LocalDate dateOfBirth,

        @NotBlank(message = "gender is required")
        @Pattern(regexp = "Male|Female|Other", message = "gender must be Male, Female, or Other")
        String gender,

        @NotBlank(message = "insurance plan is required")
        String plan,

        @NotBlank(message = "status is required")
        @Pattern(regexp = "Active|Inactive", message = "status must be Active or Inactive")
        String status) {
}
