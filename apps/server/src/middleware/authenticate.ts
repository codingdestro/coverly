import type { Request, Response, NextFunction } from "express";
import { asyncHandler, HttpError } from "./errorHandler";
import { validateSession } from "@/utils/session";
import { usersTable } from "@/db/schema";
import db from "@/db";
import { eq } from "drizzle-orm";

export const authenticate = asyncHandler(
  async (req: Request, res: Response, next: NextFunction) => {
    const sessionId = req.cookies?.session_id;

    if (!sessionId || typeof sessionId !== "string") {
      throw new HttpError(401, "Authentication required");
    }

    const session = await validateSession(sessionId);

    if (!session) {
      res.clearCookie("session_id", { path: "/" });
      throw new HttpError(401, "Session expired or invalid");
    }

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, session.userId))
      .limit(1);

    if (!user) {
      throw new HttpError(401, "User not found");
    }

    req.user = user;
    next();
  },
);
