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

// ─── Types ────────────────────────────────────────────────────────────────────

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;

export type Session = typeof sessionsTable.$inferSelect;
export type NewSession = typeof sessionsTable.$inferInsert;
