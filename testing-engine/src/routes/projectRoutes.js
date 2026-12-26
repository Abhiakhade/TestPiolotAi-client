// server/src/routes/projectRoutes.js
import { Router } from "express";
import {
  createProject,
  getProjectById,
  listProjects,
  runProjectDiscovery,
} from "../controllers/projectController.js";

const router = Router();

router.get("/", listProjects);
router.post("/", createProject);
router.get("/:id", getProjectById);
router.post("/:id/discover", runProjectDiscovery);

export default router;
