import path from "node:path";
import { fileURLToPath } from "node:url";
import { Project } from "../models/Project.js";
import { Scan } from "../models/Scan.js";
import { TestCase } from "../models/TestCase.js";
import { TestResult } from "../models/TestResult.js";
import { validateSafeTargetUrl } from "../utils/urlSecurity.js";
import { discoverWebsitePages } from "../../../testing-engine/src/discoverWebsite.js";
import { runAutomatedWebsiteTests } from "../../../testing-engine/src/runAutomatedTests.js";
import { emitToUser } from "./socketHub.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SCREENSHOT_ROOT =
  process.env.SCREENSHOT_DIR ||
  path.resolve(__dirname, "../../uploads/screenshots");

const MAX_CONCURRENT_SCANS = 2;
const pendingQueue = [];
const activeControllers = new Map();
let runningCount = 0;

export function enqueueScanJob(scanId) {
  pendingQueue.push(scanId.toString());
  pumpQueue();
}

export async function requestScanCancellation(scanId, userId) {
  const idStr = scanId.toString();
  const scan = await Scan.findOne({ _id: idStr, owner: userId });
  if (!scan) return null;

  if (
    scan.status === "completed" ||
    scan.status === "failed" ||
    scan.status === "cancelled"
  ) {
    return scan;
  }

  scan.cancelRequested = true;
  if (scan.status === "queued") {
    const idx = pendingQueue.indexOf(idStr);
    if (idx !== -1) pendingQueue.splice(idx, 1);
    scan.status = "cancelled";
    scan.completedAt = new Date();
    scan.progress = { percent: 100, stage: "Cancelled", currentPage: "" };
  }
  await scan.save();

  const controller = activeControllers.get(idStr);
  if (controller) {
    controller.abort();
  }

  emitToUser(userId, "scan:progress", {
    scanId: idStr,
    status: scan.status,
    progress: scan.progress,
  });

  return scan;
}

function pumpQueue() {
  while (runningCount < MAX_CONCURRENT_SCANS && pendingQueue.length > 0) {
    const nextScanId = pendingQueue.shift();
    runningCount += 1;
    executeScanJob(nextScanId).finally(() => {
      runningCount -= 1;
      pumpQueue();
    });
  }
}

async function executeScanJob(scanId) {
  const abortController = new AbortController();
  activeControllers.set(scanId, abortController);

  const scan = await Scan.findById(scanId);
  if (!scan || scan.cancelRequested) {
    activeControllers.delete(scanId);
    return;
  }

  const userId = scan.owner.toString();

  const updateProgress = async (progress) => {
    scan.progress = progress;
    await Scan.updateOne({ _id: scanId }, { $set: { progress } });
    emitToUser(userId, "scan:progress", {
      scanId,
      status: "running",
      progress,
    });
  };

  try {
    scan.status = "running";
    scan.startedAt = new Date();
    scan.progress = {
      percent: 5,
      stage: "Validating target DNS & security rules",
      currentPage: scan.targetUrl,
    };
    await scan.save();

    emitToUser(userId, "scan:progress", {
      scanId,
      status: "running",
      progress: scan.progress,
    });

    const project = await Project.findById(scan.project);
    if (!project) {
      throw new Error("Associated project not found");
    }

    const validated = await validateSafeTargetUrl(project.targetUrl);
    if (abortController.signal.aborted) {
      throw Object.assign(new Error("Scan cancelled by user"), {
        code: "SCAN_CANCELLED",
      });
    }

    let pagesToTest = project.discoveredPages || [];
    if (pagesToTest.length === 0) {
      await updateProgress({
        percent: 10,
        stage: "Discovering internal pages",
        currentPage: validated.normalizedUrl,
      });

      pagesToTest = await discoverWebsitePages({
        startUrl: validated.normalizedUrl,
        maxDepth: project.crawlLimits.maxDepth,
        maxPages: project.crawlLimits.maxPages,
        timeoutMs: project.crawlLimits.timeoutMs,
      });

      project.discoveredPages = pagesToTest;
      project.discoveryStatus = "completed";
      project.lastDiscoveredAt = new Date();
      await project.save();
    }

    const executionItems = await runAutomatedWebsiteTests({
      scanId,
      pagesToTest: pagesToTest.slice(0, project.crawlLimits.maxPages),
      allowedOrigin: validated.origin,
      screenshotDir: SCREENSHOT_ROOT,
      timeoutMs: project.crawlLimits.timeoutMs,
      signal: abortController.signal,
      onProgress: (p) => {
        updateProgress(p).catch(() => {});
      },
    });

    const savedResults = [];
    for (const item of executionItems) {
      const testCase = await TestCase.create({
        project: project._id,
        scan: scan._id,
        category: item.category,
        name: item.name,
        description: item.description,
        targetUrl: item.targetUrl,
        viewport: item.viewport,
      });

      const resultDoc = await TestResult.create({
        scan: scan._id,
        project: project._id,
        testCase: testCase._id,
        category: item.category,
        name: item.name,
        description: item.description,
        targetUrl: item.targetUrl,
        viewport: item.viewport,
        status: item.status,
        durationMs: item.durationMs,
        failureReason: item.failureReason,
        screenshotUrl: item.screenshotUrl || "",
        evidence: item.evidence,
      });

      savedResults.push(resultDoc);
    }

    const passed = savedResults.filter((r) => r.status === "passed").length;
    const failed = savedResults.filter((r) => r.status === "failed").length;
    const warnings = savedResults.filter((r) => r.status === "warning").length;
    const consoleErrors = savedResults.filter(
      (r) => r.category === "console_error" && r.status === "failed",
    ).length;
    const networkErrors = savedResults.filter(
      (r) => r.category === "network_error" && r.status === "failed",
    ).length;

    scan.status = "completed";
    scan.completedAt = new Date();
    scan.durationMs = scan.completedAt.getTime() - scan.startedAt.getTime();
    scan.progress = { percent: 100, stage: "Completed", currentPage: "" };
    scan.summary = {
      pagesTested: pagesToTest.length,
      totalTests: savedResults.length,
      passed,
      failed,
      warnings,
      consoleErrors,
      networkErrors,
    };
    await scan.save();

    emitToUser(userId, "scan:completed", { scanId, scan });
  } catch (err) {
    const isCancelled =
      err.code === "SCAN_CANCELLED" || abortController.signal.aborted;
    scan.status = isCancelled ? "cancelled" : "failed";
    scan.completedAt = new Date();
    scan.durationMs = scan.startedAt
      ? scan.completedAt.getTime() - scan.startedAt.getTime()
      : 0;
    scan.progress = {
      percent: 100,
      stage: isCancelled ? "Cancelled" : "Failed",
      currentPage: "",
    };
    scan.errorMessage = isCancelled
      ? "Cancelled by user"
      : err.message || "Scan execution failed";
    await scan.save();

    emitToUser(userId, isCancelled ? "scan:cancelled" : "scan:failed", {
      scanId,
      scan,
      message: scan.errorMessage,
    });
  } finally {
    activeControllers.delete(scanId);
  }
}
