package com.ai4devs.ats.dto;

import java.time.LocalDate;
import jakarta.validation.constraints.*;

public record ExperienceDto(
    Integer experienceId,
    Integer candidateId,
    @NotBlank(message = "jobTitle is required") String jobTitle,
    @NotBlank(message = "company is required") String company,
    LocalDate startDate,
    LocalDate endDate,
    String description
) {}
