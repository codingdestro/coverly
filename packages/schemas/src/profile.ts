import { z } from "zod";

// ─── Social Links ─────────────────────────────────────────────────────────────

export const SocialLinksSchema = z.object({
  linkedinUrl: z.string().url().optional(),
  githubUrl: z.string().url().optional(),
  portfolioUrl: z.string().url().optional(),
  twitterUrl: z.string().url().optional(),
});

// ─── Profile ──────────────────────────────────────────────────────────────────

export const CreateProfileSchema = z.object({
  phone: z.string().optional(),
  location: z.string().optional(),
  title: z.string().optional(),
  summary: z.string().optional(),
}).merge(SocialLinksSchema);

export const ProfileSchema = CreateProfileSchema.extend({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

// ─── Work Experience ──────────────────────────────────────────────────────────

export const CreateWorkExperienceSchema = z.object({
  company: z.string().min(1).max(200),
  position: z.string().min(1).max(200),
  location: z.string().optional(),
  startDate: z.string(),
  endDate: z.string().optional(),
  current: z.boolean().optional().default(false),
  description: z.string().optional(),
});

export const WorkExperienceSchema = CreateWorkExperienceSchema.extend({
  id: z.string().uuid(),
  profileId: z.string().uuid(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

// ─── Education ────────────────────────────────────────────────────────────────

export const CreateEducationSchema = z.object({
  school: z.string().min(1).max(200),
  degree: z.string().min(1).max(200),
  field: z.string().min(1).max(200),
  startDate: z.string(),
  endDate: z.string().optional(),
  gpa: z.string().optional(),
});

export const EducationSchema = CreateEducationSchema.extend({
  id: z.string().uuid(),
  profileId: z.string().uuid(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

// ─── Skill ────────────────────────────────────────────────────────────────────

export const CreateSkillSchema = z.object({
  name: z.string().min(1).max(100),
  level: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional(),
  category: z.string().max(100).optional(),
});

export const SkillSchema = CreateSkillSchema.extend({
  id: z.string().uuid(),
  profileId: z.string().uuid(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

// ─── Project ──────────────────────────────────────────────────────────────────

export const CreateProjectSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  url: z.string().url().optional(),
  technologies: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  current: z.boolean().optional().default(false),
});

export const ProjectSchema = CreateProjectSchema.extend({
  id: z.string().uuid(),
  profileId: z.string().uuid(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

// ─── Certification ────────────────────────────────────────────────────────────

export const CreateCertificationSchema = z.object({
  name: z.string().min(1).max(200),
  issuer: z.string().min(1).max(200),
  date: z.string().optional(),
  url: z.string().url().optional(),
  expiresAt: z.string().optional(),
});

export const CertificationSchema = CreateCertificationSchema.extend({
  id: z.string().uuid(),
  profileId: z.string().uuid(),
  createdAt: z.number(),
  updatedAt: z.number(),
});

// ─── Full Resume (nested) ────────────────────────────────────────────────────

export const CreateResumeSchema = z.object({
  profile: CreateProfileSchema,
  workExperiences: z.array(CreateWorkExperienceSchema).optional(),
  educations: z.array(CreateEducationSchema).optional(),
  skills: z.array(CreateSkillSchema).optional(),
  projects: z.array(CreateProjectSchema).optional(),
  certifications: z.array(CreateCertificationSchema).optional(),
});
