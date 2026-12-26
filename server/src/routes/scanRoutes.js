import { Router } from "express";
import {
  cancelScan,
  compareScans,
  deleteScan,
  exportScanReport,
  getScanDetails,
  listUserScans,
  runScanAiAnalysis,
  runSingleResultAiAnalysis,
} from "../controllers/scanController.js";

const router = Router();

router.get("/", listUserScans);
router.get("/compare", compareScans);
router.get("/:scanId", getScanDetails);
router.get("/:scanId/export", exportScanReport);
router.delete("/:scanId", deleteScan);
router.post("/:scanId/cancel", cancelScan);
router.post("/:scanId/analyze", runScanAiAnalysis);
router.post("/:scanId/results/:resultId/analyze", runSingleResultAiAnalysis);

export default router;
