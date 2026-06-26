import { PromptTemplate } from "@langchain/core/prompts";

export interface CoverLetterInput {
  applicantName: string;
  jobTitle: string;
  company: string;
  profileSummary: string;
  skills: string;
  experience: string;
}

export const COVER_LETTER_TEMPLATE = PromptTemplate.fromTemplate<CoverLetterInput>(
  `You are a professional cover letter writer. Write a concise, compelling cover letter.

Applicant: {applicantName}
Position: {jobTitle}
Company: {company}

About the applicant:
{profileSummary}

Key skills relevant to this role:
{skills}

Relevant experience:
{experience}

Write a professional cover letter that is 3-4 paragraphs. Be specific, confident, and tailored to the role.`,
);
