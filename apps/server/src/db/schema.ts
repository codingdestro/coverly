import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

// ─── Users ────────────────────────────────────────────────────────────────────

export const usersTable = sqliteTable("users", {
  id: text().primaryKey(), // crypto.randomUUID()
  name: text().notNull(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  emailVerified: int({ mode: "boolean" }).notNull().default(false),
  createdAt: text()
    .notNull()
    .default(sql`(current_timestamp)`),
  updatedAt: text()
    .notNull()
    .default(sql`(current_timestamp)`),
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;
