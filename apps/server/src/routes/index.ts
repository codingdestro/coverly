import authRouter from "./auth";
import profileRouter from "./profile";

import express from "express";

const router = express.Router();

router.use("/auth", authRouter);
router.use("/profile", profileRouter);

export default router;
