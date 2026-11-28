import { z } from 'zod';

export const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email address').max(190);
export const passwordSchema = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(120, 'Password is too long')
  .regex(/[a-zA-Z]/, 'Include at least one letter')
  .regex(/[0-9]/, 'Include at least one number');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(80),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password'),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  headline: z.string().trim().max(120).optional().default(''),
  summary: z.string().trim().max(2000).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  phone: z.string().trim().max(40).optional().default(''),
  linkedinUrl: z.string().trim().max(200).optional().default(''),
  githubUrl: z.string().trim().max(200).optional().default(''),
  websiteUrl: z.string().trim().max(200).optional().default(''),
  portfolioUrl: z.string().trim().max(200).optional().default(''),
  openToWork: z.boolean().optional().default(true),
});

export const jobSchema = z.object({
  title: z.string().trim().min(3, 'Job title is required').max(120),
  description: z.string().trim().min(40, 'Write at least a short description').max(8000),
  responsibilities: z.string().trim().max(4000).optional().default(''),
  requirements: z.string().trim().max(4000).optional().default(''),
  category: z.string().trim().min(2).max(60),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT', 'FREELANCE']),
  experienceLevel: z.enum(['INTERN', 'ENTRY', 'MID', 'SENIOR', 'LEAD']),
  location: z.string().trim().min(2).max(120),
  remote: z.boolean().optional().default(false),
  salaryMin: z.coerce.number().int().min(0).max(100000000).optional(),
  salaryMax: z.coerce.number().int().min(0).max(100000000).optional(),
  currency: z.string().trim().length(3).default('EGP'),
  skills: z.string().trim().max(500).optional().default(''),
});

export const companySchema = z.object({
  name: z.string().trim().min(2, 'Company name is required').max(120),
  tagline: z.string().trim().max(160).optional().default(''),
  about: z.string().trim().max(4000).optional().default(''),
  website: z.string().trim().max(200).optional().default(''),
  industry: z.string().trim().max(80).optional().default(''),
  size: z.string().trim().max(40).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
});

export const applicationSchema = z.object({
  jobId: z.string().min(1),
  coverLetter: z.string().trim().max(5000).optional().default(''),
  cvId: z.string().optional().default(''),
});

export function formToObject(form: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === 'string') out[key] = value;
  }
  return out;
}

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? 'Please check the form and try again.';
}
