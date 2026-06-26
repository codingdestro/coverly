import express from "express";
import { asyncHandler, HttpError } from "@/middleware/errorHandler";
import { authenticate } from "@/middleware/authenticate";
import db from "@/db";
import {
  profilesTable,
  workExperiencesTable,
  educationsTable,
  skillsTable,
  projectsTable,
  certificationsTable,
} from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { generateUUID } from "@/utils/hashPassword";
import {
  CreateResumeSchema,
  CreateProfileSchema,
  CreateWorkExperienceSchema,
  CreateEducationSchema,
  CreateSkillSchema,
  CreateProjectSchema,
  CreateCertificationSchema,
} from "@coverly/schemas";

const router = express.Router();

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function getOwnedProfile(profileId: string, userId: string) {
  const [profile] = await db
    .select()
    .from(profilesTable)
    .where(and(eq(profilesTable.id, profileId), eq(profilesTable.userId, userId)))
    .limit(1);

  if (!profile) throw new HttpError(404, "Profile not found");
  return profile;
}

// ─── GET /profile — List all profiles ─────────────────────────────────────────

router.get(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const profiles = await db
      .select()
      .from(profilesTable)
      .where(eq(profilesTable.userId, req.user!.id));

    res.json({ profiles });
  }),
);

// ─── GET /profile/:profileId — Get full resume ────────────────────────────────

router.get(
  "/:profileId",
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);

    const [workExperiences, educations, skills, projects, certifications] =
      await Promise.all([
        db
          .select()
          .from(workExperiencesTable)
          .where(eq(workExperiencesTable.profileId, profile.id)),
        db
          .select()
          .from(educationsTable)
          .where(eq(educationsTable.profileId, profile.id)),
        db
          .select()
          .from(skillsTable)
          .where(eq(skillsTable.profileId, profile.id)),
        db
          .select()
          .from(projectsTable)
          .where(eq(projectsTable.profileId, profile.id)),
        db
          .select()
          .from(certificationsTable)
          .where(eq(certificationsTable.profileId, profile.id)),
      ]);

    res.json({ profile, workExperiences, educations, skills, projects, certifications });
  }),
);

// ─── POST /profile — Create profile + children (transactional) ────────────────

router.post(
  "/",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateResumeSchema.parse(req.body);

    const profileId = await db.transaction(async (tx) => {
      const id = generateUUID();
      await tx.insert(profilesTable).values({ id, userId: req.user!.id, ...data.profile });

      if (data.workExperiences) {
        for (const exp of data.workExperiences) {
          await tx.insert(workExperiencesTable).values({ id: generateUUID(), profileId: id, ...exp });
        }
      }

      if (data.educations) {
        for (const edu of data.educations) {
          await tx.insert(educationsTable).values({ id: generateUUID(), profileId: id, ...edu });
        }
      }

      if (data.skills) {
        for (const skill of data.skills) {
          await tx.insert(skillsTable).values({ id: generateUUID(), profileId: id, ...skill });
        }
      }

      if (data.projects) {
        for (const project of data.projects) {
          await tx.insert(projectsTable).values({ id: generateUUID(), profileId: id, ...project });
        }
      }

      if (data.certifications) {
        for (const cert of data.certifications) {
          await tx.insert(certificationsTable).values({ id: generateUUID(), profileId: id, ...cert });
        }
      }

      return id;
    });

    res.status(201).json({ message: "Profile created", profileId });
  }),
);

// ─── PUT /profile/:profileId — Update profile metadata ────────────────────────

router.put(
  "/:profileId",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateProfileSchema.partial().parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);

    await db.update(profilesTable).set(data).where(eq(profilesTable.id, profile.id));
    res.json({ message: "Profile updated" });
  }),
);

// ─── DELETE /profile/:profileId — Delete profile + children ───────────────────

router.delete(
  "/:profileId",
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    await db.delete(profilesTable).where(eq(profilesTable.id, profile.id));
    res.json({ message: "Profile deleted" });
  }),
);

// ═══════════════════════════════════════════════════════════════════════════════
// CHILD ENTITY CRUD
// ═══════════════════════════════════════════════════════════════════════════════

// ─── Work Experiences ─────────────────────────────────────────────────────────

router.post(
  "/:profileId/work-experiences",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateWorkExperienceSchema.parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const id = generateUUID();
    await db.insert(workExperiencesTable).values({ id, profileId: profile.id, ...data });
    res.status(201).json({ message: "Work experience added", id });
  }),
);

router.put(
  "/:profileId/work-experiences/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateWorkExperienceSchema.partial().parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(workExperiencesTable)
      .where(and(eq(workExperiencesTable.id, req.params.childId), eq(workExperiencesTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Work experience not found");

    await db.update(workExperiencesTable).set(data).where(eq(workExperiencesTable.id, req.params.childId));
    res.json({ message: "Work experience updated" });
  }),
);

router.delete(
  "/:profileId/work-experiences/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(workExperiencesTable)
      .where(and(eq(workExperiencesTable.id, req.params.childId), eq(workExperiencesTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Work experience not found");

    await db.delete(workExperiencesTable).where(eq(workExperiencesTable.id, req.params.childId));
    res.json({ message: "Work experience deleted" });
  }),
);

// ─── Education ────────────────────────────────────────────────────────────────

router.post(
  "/:profileId/education",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateEducationSchema.parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const id = generateUUID();
    await db.insert(educationsTable).values({ id, profileId: profile.id, ...data });
    res.status(201).json({ message: "Education added", id });
  }),
);

router.put(
  "/:profileId/education/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateEducationSchema.partial().parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(educationsTable)
      .where(and(eq(educationsTable.id, req.params.childId), eq(educationsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Education not found");

    await db.update(educationsTable).set(data).where(eq(educationsTable.id, req.params.childId));
    res.json({ message: "Education updated" });
  }),
);

router.delete(
  "/:profileId/education/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(educationsTable)
      .where(and(eq(educationsTable.id, req.params.childId), eq(educationsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Education not found");

    await db.delete(educationsTable).where(eq(educationsTable.id, req.params.childId));
    res.json({ message: "Education deleted" });
  }),
);

// ─── Skills ───────────────────────────────────────────────────────────────────

router.post(
  "/:profileId/skills",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateSkillSchema.parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const id = generateUUID();
    await db.insert(skillsTable).values({ id, profileId: profile.id, ...data });
    res.status(201).json({ message: "Skill added", id });
  }),
);

router.put(
  "/:profileId/skills/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateSkillSchema.partial().parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(skillsTable)
      .where(and(eq(skillsTable.id, req.params.childId), eq(skillsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Skill not found");

    await db.update(skillsTable).set(data).where(eq(skillsTable.id, req.params.childId));
    res.json({ message: "Skill updated" });
  }),
);

router.delete(
  "/:profileId/skills/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(skillsTable)
      .where(and(eq(skillsTable.id, req.params.childId), eq(skillsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Skill not found");

    await db.delete(skillsTable).where(eq(skillsTable.id, req.params.childId));
    res.json({ message: "Skill deleted" });
  }),
);

// ─── Projects ─────────────────────────────────────────────────────────────────

router.post(
  "/:profileId/projects",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateProjectSchema.parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const id = generateUUID();
    await db.insert(projectsTable).values({ id, profileId: profile.id, ...data });
    res.status(201).json({ message: "Project added", id });
  }),
);

router.put(
  "/:profileId/projects/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateProjectSchema.partial().parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(projectsTable)
      .where(and(eq(projectsTable.id, req.params.childId), eq(projectsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Project not found");

    await db.update(projectsTable).set(data).where(eq(projectsTable.id, req.params.childId));
    res.json({ message: "Project updated" });
  }),
);

router.delete(
  "/:profileId/projects/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(projectsTable)
      .where(and(eq(projectsTable.id, req.params.childId), eq(projectsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Project not found");

    await db.delete(projectsTable).where(eq(projectsTable.id, req.params.childId));
    res.json({ message: "Project deleted" });
  }),
);

// ─── Certifications ───────────────────────────────────────────────────────────

router.post(
  "/:profileId/certifications",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateCertificationSchema.parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const id = generateUUID();
    await db.insert(certificationsTable).values({ id, profileId: profile.id, ...data });
    res.status(201).json({ message: "Certification added", id });
  }),
);

router.put(
  "/:profileId/certifications/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const data = CreateCertificationSchema.partial().parse(req.body);
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(certificationsTable)
      .where(and(eq(certificationsTable.id, req.params.childId), eq(certificationsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Certification not found");

    await db.update(certificationsTable).set(data).where(eq(certificationsTable.id, req.params.childId));
    res.json({ message: "Certification updated" });
  }),
);

router.delete(
  "/:profileId/certifications/:childId",
  authenticate,
  asyncHandler(async (req, res) => {
    const profile = await getOwnedProfile(req.params.profileId, req.user!.id);
    const [row] = await db
      .select()
      .from(certificationsTable)
      .where(and(eq(certificationsTable.id, req.params.childId), eq(certificationsTable.profileId, profile.id)))
      .limit(1);
    if (!row) throw new HttpError(404, "Certification not found");

    await db.delete(certificationsTable).where(eq(certificationsTable.id, req.params.childId));
    res.json({ message: "Certification deleted" });
  }),
);

export default router;
