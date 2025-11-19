package com.ai4devs.ats.service.impl;

import com.ai4devs.ats.dto.CandidateDto;
import com.ai4devs.ats.model.Candidate;
import com.ai4devs.ats.repository.CandidateRepository;
import com.ai4devs.ats.service.CandidateService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
public class CandidateServiceImpl implements CandidateService {

    @Autowired
    private CandidateRepository candidateRepository;

    @Override
    public Page<CandidateDto> listCandidates(Pageable pageable) {
        Page<Candidate> page = candidateRepository.findAll(pageable);
        var dtos = page.stream().map(this::toDto).collect(Collectors.toList());
        return new PageImpl<>(dtos, pageable, page.getTotalElements());
    }

    @Override
    @Transactional
    public CandidateDto createCandidate(CandidateDto candidateDto) {
        // Basic mapping - persist candidate and related lists
        Candidate c = new Candidate();
        c.setFirstName(candidateDto.firstName());
        c.setLastName(candidateDto.lastName());
        c.setSecondLastName(candidateDto.secondLastName());
        c.setEmail(candidateDto.email());
        c.setPhone(candidateDto.phone());
        c.setAddress(candidateDto.address());
        c.setCurrentCompany(candidateDto.currentCompany());
        c.setDesiredSalary(candidateDto.desiredSalary());
        c.setDaysToIncorporate(candidateDto.daysToIncorporate());
        c.setMeetsRequirements(candidateDto.meetsRequirements());

        Candidate saved = candidateRepository.save(c);
        return toDto(saved);
    }

    private CandidateDto toDto(Candidate c) {
        return new CandidateDto(
                c.getCandidateId(),
                c.getFirstName(),
                c.getLastName(),
                c.getSecondLastName(),
                c.getEmail(),
                c.getPhone(),
                c.getAddress(),
                c.getCurrentCompany(),
                c.getDesiredSalary(),
                c.getDaysToIncorporate(),
                c.getMeetsRequirements(),
                c.getCreatedAt(),
                null,
                null,
                null
        );
    }
}
