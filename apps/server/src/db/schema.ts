import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─── Users ────────────────────────────────────────────────────────────────────

export const usersTable = sqliteTable("users", {
  id: text().primaryKey(), // crypto.randomUUID()
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  salt: text().notNull(),
  // createdAt: text().notNull().default(sql.raw("current_timestamp")), //fix this
  // updatedAt: text().notNull().default(sql.raw("current_timestamp")),
});

// ─── Sessions ─────────────────────────────────────────────────────────────────

export const sessionsTable = sqliteTable("sessions", {
  id: text().primaryKey(), // crypto.randomUUID()
  userId: text()
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  expiresAt: int({ mode: "timestamp_ms" }).notNull(),
  createdAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

// ─── Profiles ─────────────────────────────────────────────────────────────────

export const profilesTable = sqliteTable("profiles", {
  id: text().primaryKey(),
  userId: text()
    .notNull()
    .unique()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  phone: text(),
  location: text(),
  title: text(),
  summary: text(),
  linkedinUrl: text(),
  githubUrl: text(),
  portfolioUrl: text(),
  twitterUrl: text(),
  createdAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
  updatedAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

// ─── Work Experience ──────────────────────────────────────────────────────────

export const workExperiencesTable = sqliteTable("work_experiences", {
  id: text().primaryKey(),
  profileId: text()
    .notNull()
    .references(() => profilesTable.id, { onDelete: "cascade" }),
  company: text().notNull(),
  position: text().notNull(),
  location: text(),
  startDate: text().notNull(),
  endDate: text(),
  current: int({ mode: "boolean" }).notNull().default(false),
  description: text(),
  createdAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
  updatedAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

// ─── Education ────────────────────────────────────────────────────────────────

export const educationsTable = sqliteTable("educations", {
  id: text().primaryKey(),
  profileId: text()
    .notNull()
    .references(() => profilesTable.id, { onDelete: "cascade" }),
  school: text().notNull(),
  degree: text().notNull(),
  field: text().notNull(),
  startDate: text().notNull(),
  endDate: text(),
  gpa: text(),
  createdAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
  updatedAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

// ─── Skills ───────────────────────────────────────────────────────────────────

export const skillsTable = sqliteTable("skills", {
  id: text().primaryKey(),
  profileId: text()
    .notNull()
    .references(() => profilesTable.id, { onDelete: "cascade" }),
  name: text().notNull(),
  level: text(),
  category: text(),
  createdAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
  updatedAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

// ─── Projects ─────────────────────────────────────────────────────────────────

export const projectsTable = sqliteTable("projects", {
  id: text().primaryKey(),
  profileId: text()
    .notNull()
    .references(() => profilesTable.id, { onDelete: "cascade" }),
  name: text().notNull(),
  description: text(),
  url: text(),
  technologies: text(),
  startDate: text(),
  endDate: text(),
  current: int({ mode: "boolean" }).notNull().default(false),
  createdAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
  updatedAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

// ─── Certifications ───────────────────────────────────────────────────────────

export const certificationsTable = sqliteTable("certifications", {
  id: text().primaryKey(),
  profileId: text()
    .notNull()
    .references(() => profilesTable.id, { onDelete: "cascade" }),
  name: text().notNull(),
  issuer: text().notNull(),
  date: text(),
  url: text(),
  expiresAt: text(),
  createdAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
  updatedAt: int({ mode: "timestamp_ms" })
    .notNull()
    .default(sql`(unixepoch('subsec') * 1000)`),
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;

export type Session = typeof sessionsTable.$inferSelect;
export type NewSession = typeof sessionsTable.$inferInsert;

export type Profile = typeof profilesTable.$inferSelect;
export type NewProfile = typeof profilesTable.$inferInsert;

export type WorkExperience = typeof workExperiencesTable.$inferSelect;
export type NewWorkExperience = typeof workExperiencesTable.$inferInsert;

export type Education = typeof educationsTable.$inferSelect;
export type NewEducation = typeof educationsTable.$inferInsert;

export type Skill = typeof skillsTable.$inferSelect;
export type NewSkill = typeof skillsTable.$inferInsert;

export type Project = typeof projectsTable.$inferSelect;
export type NewProject = typeof projectsTable.$inferInsert;

export type Certification = typeof certificationsTable.$inferSelect;
export type NewCertification = typeof certificationsTable.$inferInsert;
