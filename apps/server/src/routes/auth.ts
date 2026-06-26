import express from "express";
import { z } from "zod";
import { usersTable, sessionsTable } from "@/db/schema";
import { asyncHandler, HttpError } from "@/middleware/errorHandler";
import { authenticate } from "@/middleware/authenticate";
import db from "@/db";
import { eq } from "drizzle-orm";
import {
  generateSalt,
  hashPassword,
  comparePassword,
  generateUUID,
} from "@/utils/hashPassword";
import { createSession } from "@/utils/session";

const router = express.Router();

// ─── Validation Schemas ───────────────────────────────────────────────────────

const signUpSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

// ─── POST /auth/signup — Register a new user ─────────────────────────────────

router.post(
  "/signup",
  asyncHandler(async (req, res) => {
    const { name, email, password } = signUpSchema.parse(req.body);

    const [existingUser] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (existingUser) {
      throw new HttpError(409, "A user with this email already exists");
    }

    const salt = generateSalt();
    const hashedPassword = hashPassword(password, salt);

    const id = generateUUID();
    await db.insert(usersTable).values({ id, name, email, passwordHash: hashedPassword, salt });

    const { session, cookieOptions } = await createSession(id);
    res.cookie("session_id", session.id, cookieOptions);

    res.status(201).json({
      message: "Signed up successfully",
      user: { id, name, email },
    });
  }),
);

// ─── POST /auth/signin — Log in an existing user ─────────────────────────────

router.post(
  "/signin",
  asyncHandler(async (req, res) => {
    const { email, password } = signInSchema.parse(req.body);

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (!user || !comparePassword(password, user.salt, user.passwordHash)) {
      throw new HttpError(401, "Invalid email or password");
    }

    const { session, cookieOptions } = await createSession(user.id);
    res.cookie("session_id", session.id, cookieOptions);

    res.json({
      message: "Signed in successfully",
      user: { id: user.id, name: user.name, email: user.email },
    });
  }),
);

// ─── POST /auth/signout — Log out (clear session) ────────────────────────────

router.post(
  "/signout",
  authenticate,
  asyncHandler(async (req, res) => {
    const sessionId = req.cookies?.session_id;

    if (sessionId) {
      await db.delete(sessionsTable).where(eq(sessionsTable.id, sessionId));
    }

    res.clearCookie("session_id", { path: "/" });
    res.json({ message: "Signed out successfully" });
  }),
);

// ─── GET /auth/me — Get current user (protected) ─────────────────────────────

router.get(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({
      user: {
        id: req.user!.id,
        name: req.user!.name,
        email: req.user!.email,
      },
    });
  }),
);

export default router;
