package com.ai4devs.ats.controller;

import com.ai4devs.ats.dto.CandidateDto;
import com.ai4devs.ats.service.CandidateService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/candidates")
public class CandidateController {

    @Autowired
    private CandidateService candidateService;

    @GetMapping
    public ResponseEntity<Page<CandidateDto>> getCandidates(@RequestParam(defaultValue = "0") int page,
                                                            @RequestParam(defaultValue = "10") int size) {
        var result = candidateService.listCandidates(PageRequest.of(page, size));
        return ResponseEntity.ok(result);
    }

    @PostMapping("/manual")
    public ResponseEntity<CandidateDto> addCandidateManual(@Valid @RequestBody CandidateDto candidateDto) {
        var created = candidateService.createCandidate(candidateDto);
        return ResponseEntity.status(201).body(created);
    }

    @PostMapping("/upload")
    public ResponseEntity<String> uploadCandidateDocument() {
        // TODO: Implementar lógica de carga y procesamiento de documentos (multipart, mock OCR)
        return ResponseEntity.status(501).body("Not implemented");
    }
}
