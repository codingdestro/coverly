import db from "@/db";
import { sessionsTable } from "@/db/schema";
import { and, eq, gt, lt } from "drizzle-orm";
import { generateUUID } from "./hashPassword";

const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface SessionData {
  id: string;
  userId: string;
}

export async function createSession(userId: string): Promise<{
  session: SessionData;
  cookieOptions: {
    httpOnly: boolean;
    secure: boolean;
    sameSite: "lax" | "strict";
    maxAge: number;
    path: string;
  };
}> {
  // Clean up expired sessions for this user
  await db
    .delete(sessionsTable)
    .where(
      and(
        eq(sessionsTable.userId, userId),
        lt(sessionsTable.expiresAt, new Date()),
      ),
    );

  const id = generateUUID();
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_MS);

  await db.insert(sessionsTable).values({ id, userId, expiresAt });

  return {
    session: { id, userId },
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: SESSION_MAX_AGE_MS,
      path: "/",
    },
  };
}

export async function validateSession(
  sessionId: string,
): Promise<SessionData | null> {
  const [session] = await db
    .select()
    .from(sessionsTable)
    .where(
      and(
        eq(sessionsTable.id, sessionId),
        gt(sessionsTable.expiresAt, new Date()),
      ),
    )
    .limit(1);

  return session ? { id: session.id, userId: session.userId } : null;
}
