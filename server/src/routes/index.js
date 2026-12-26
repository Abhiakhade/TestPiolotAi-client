import { Router } from "express";
import authRoutes from "./authRoutes.js";
import projectRoutes from "./projectRoutes.js";
import scanRoutes from "./scanRoutes.js";
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", service: "testpilot-api" });
});

router.use("/auth", authRoutes);
router.use("/projects", requireAuth, projectRoutes);
router.use("/scans", requireAuth, scanRoutes);

export default router;
