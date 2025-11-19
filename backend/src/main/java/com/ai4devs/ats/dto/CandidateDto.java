package com.ai4devs.ats.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import jakarta.validation.constraints.*;

public record CandidateDto(
    Integer candidateId,
    @NotBlank(message = "firstName is required") String firstName,
    @NotBlank(message = "lastName is required") String lastName,
    String secondLastName,
    @NotBlank(message = "email is required") @Email(message = "email must be valid") String email,
    String phone,
    String address,
    String currentCompany,
    @Positive(message = "desiredSalary must be positive") BigDecimal desiredSalary,
    @Min(value = 0, message = "daysToIncorporate must be >= 0") Integer daysToIncorporate,
    Boolean meetsRequirements,
    LocalDateTime createdAt,
    List<EducationDto> education,
    List<ExperienceDto> experience,
    List<DocumentDto> documents
) {}
