package com.ai4devs.ats.dto;

import java.time.LocalDateTime;
import jakarta.validation.constraints.*;

public record DocumentDto(
    Integer documentId,
    Integer candidateId,
    @NotBlank(message = "fileName is required") String fileName,
    @Pattern(regexp = "PDF|DOCX", message = "fileType must be PDF or DOCX") String fileType,
    @NotBlank(message = "filePath is required") String filePath,
    LocalDateTime uploadedAt
) {}
