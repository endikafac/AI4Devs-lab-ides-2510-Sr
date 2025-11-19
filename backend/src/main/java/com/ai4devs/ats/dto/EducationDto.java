package com.ai4devs.ats.dto;

import java.time.LocalDate;
import jakarta.validation.constraints.*;

public record EducationDto(
    Integer educationId,
    Integer candidateId,
    @NotBlank(message = "degree is required") String degree,
    @NotBlank(message = "institution is required") String institution,
    LocalDate startDate,
    LocalDate endDate,
    String description
) {}
