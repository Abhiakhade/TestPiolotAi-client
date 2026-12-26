import { Router } from "express";
import {
  createProject,
  listProjects,
  getProjectById,
  updateProject,
  deleteProject,
  runProjectDiscovery,
} from "../controllers/projectController.js";
import { startProjectScan } from "../controllers/scanController.js";

const router = Router();

router.post("/", createProject);
router.get("/", listProjects);
router.get("/:id", getProjectById);
router.patch("/:id", updateProject);
router.delete("/:id", deleteProject);
router.post("/:id/discover", runProjectDiscovery);
router.post("/:id/scans", startProjectScan);

export default router;
