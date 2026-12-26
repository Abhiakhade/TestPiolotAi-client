// server/src/routes/index.js
import { Router } from "express";
import authRoutes from "./authRoutes.js";
import projectRoutes from "./projectRoutes.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "testpilot-api" });
});

router.use("/auth", authRoutes);
router.use("/projects", requireAuth, projectRoutes);

export default router;
