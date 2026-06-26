import authRouter from "./auth";
import profileRouter from "./profile";
import coverletterRouter from "./coverletter";

import express from "express";

const router = express.Router();

router.use("/auth", authRouter);
router.use("/profile", profileRouter);
router.use("/coverletter", coverletterRouter);

export default router;
