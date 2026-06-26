import type { z } from "zod";
import type {
  CreateProfileSchema,
  ProfileSchema,
  CreateWorkExperienceSchema,
  WorkExperienceSchema,
  CreateEducationSchema,
  EducationSchema,
  CreateSkillSchema,
  SkillSchema,
  CreateProjectSchema,
  ProjectSchema,
  CreateCertificationSchema,
  CertificationSchema,
  CreateResumeSchema,
} from "@coverly/schemas";

export type Profile = z.infer<typeof ProfileSchema>;
export type CreateProfileInput = z.infer<typeof CreateProfileSchema>;

export type WorkExperience = z.infer<typeof WorkExperienceSchema>;
export type CreateWorkExperienceInput = z.infer<typeof CreateWorkExperienceSchema>;

export type Education = z.infer<typeof EducationSchema>;
export type CreateEducationInput = z.infer<typeof CreateEducationSchema>;

export type Skill = z.infer<typeof SkillSchema>;
export type CreateSkillInput = z.infer<typeof CreateSkillSchema>;

export type Project = z.infer<typeof ProjectSchema>;
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;

export type Certification = z.infer<typeof CertificationSchema>;
export type CreateCertificationInput = z.infer<typeof CreateCertificationSchema>;

export type CreateResumeInput = z.infer<typeof CreateResumeSchema>;
