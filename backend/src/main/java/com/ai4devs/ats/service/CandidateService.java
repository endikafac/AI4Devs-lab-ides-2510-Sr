package com.ai4devs.ats.service;

import com.ai4devs.ats.dto.CandidateDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface CandidateService {
    Page<CandidateDto> listCandidates(Pageable pageable);
    CandidateDto createCandidate(CandidateDto candidateDto);
}
