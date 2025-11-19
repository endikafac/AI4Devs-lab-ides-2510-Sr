package com.ai4devs.ats.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "candidate")
public class Candidate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer candidateId;

    @Column(nullable = false, length = 100)
    private String firstName;

    @Column(nullable = false, length = 100)
    private String lastName;

    @Column(length = 100)
    private String secondLastName;

    @Column(nullable = false, unique = true, length = 255)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 255)
    private String address;

    @Column(length = 100)
    private String currentCompany;

    @Column(precision = 10, scale = 2)
    private BigDecimal desiredSalary;

    private Integer daysToIncorporate;

    private Boolean meetsRequirements = Boolean.FALSE;

    private LocalDateTime createdAt = LocalDateTime.now();

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Education> education = new ArrayList<>();

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Experience> experience = new ArrayList<>();

    @OneToMany(mappedBy = "candidate", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Document> documents = new ArrayList<>();

    // Getters and setters
    public Integer getCandidateId() { return candidateId; }
    public void setCandidateId(Integer candidateId) { this.candidateId = candidateId; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getSecondLastName() { return secondLastName; }
    public void setSecondLastName(String secondLastName) { this.secondLastName = secondLastName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public String getCurrentCompany() { return currentCompany; }
    public void setCurrentCompany(String currentCompany) { this.currentCompany = currentCompany; }
    public BigDecimal getDesiredSalary() { return desiredSalary; }
    public void setDesiredSalary(BigDecimal desiredSalary) { this.desiredSalary = desiredSalary; }
    public Integer getDaysToIncorporate() { return daysToIncorporate; }
    public void setDaysToIncorporate(Integer daysToIncorporate) { this.daysToIncorporate = daysToIncorporate; }
    public Boolean getMeetsRequirements() { return meetsRequirements; }
    public void setMeetsRequirements(Boolean meetsRequirements) { this.meetsRequirements = meetsRequirements; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public List<Education> getEducation() { return education; }
    public List<Experience> getExperience() { return experience; }
    public List<Document> getDocuments() { return documents; }

}
