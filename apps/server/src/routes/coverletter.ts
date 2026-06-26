import express from "express";
import { z } from "zod";
import { asyncHandler } from "@/middleware/errorHandler";
import { authenticate } from "@/middleware/authenticate";
import { getModel } from "@/utils/llm";
import { COVER_LETTER_TEMPLATE } from "@/prompts";

const router = express.Router();

const generateCoverLetterSchema = z.object({
  jobTitle: z.string().min(1).max(200),
  company: z.string().min(1).max(200),
  profileSummary: z.string().min(1).max(2000),
  skills: z.string().min(1).max(1000),
  experience: z.string().min(1).max(3000),
});

router.post(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const input = generateCoverLetterSchema.parse(req.body);

    const chain = COVER_LETTER_TEMPLATE.pipe(getModel());
    const result = await chain.invoke({
      applicantName: req.user!.name,
      ...input,
    });

    const coverLetter = typeof result.content === "string" ? result.content : "";

    res.json({ coverLetter });
  }),
);

export default router;
