import { z } from 'zod';

export const CandidateSchema = z.object({
  first_name: z.string().min(1, 'first_name is required'),
  last_name: z.string().min(1, 'last_name is required'),
  second_last_name: z.string().optional(),
  email: z.string().email('email must be valid'),
  phone: z.string().optional(),
  address: z.string().optional(),
  current_company: z.string().optional(),
  desired_salary: z.number().positive('desired_salary must be positive').optional(),
  days_to_incorporate: z.number().int().min(0, 'days_to_incorporate must be >= 0').optional(),
  meets_requirements: z.boolean().optional(),
});

export const EducationSchema = z.object({
  degree: z.string().min(1),
  institution: z.string().min(1),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  description: z.string().optional(),
});

export const ExperienceSchema = z.object({
  job_title: z.string().min(1),
  company: z.string().min(1),
  start_date: z.string().optional(),
  end_date: z.string().optional(),
  description: z.string().optional(),
});

export const DocumentSchema = z.object({
  file_name: z.string().min(1),
  file_type: z.enum(['PDF', 'DOCX']),
  file_path: z.string().min(1),
});

export const PayloadSchema = z.object({
  candidate: CandidateSchema,
  educations: z.array(EducationSchema).optional(),
  experiences: z.array(ExperienceSchema).optional(),
  documents: z.array(DocumentSchema).optional(),
});
