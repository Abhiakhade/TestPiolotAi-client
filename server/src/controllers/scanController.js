import { Project } from "../models/Project.js";
import { Scan } from "../models/Scan.js";
import { TestResult } from "../models/TestResult.js";
import { validateSafeTargetUrl } from "../utils/urlSecurity.js";
import {
  enqueueScanJob,
  requestScanCancellation,
} from "../services/scanQueue.js";
import {
  analyzeScanSummary,
  analyzeTestResult,
} from "../services/aiAnalyzer.js";
import { TestCase } from "../models/TestCase.js";


function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function startProjectScan(req, res, next) {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const validated = await validateSafeTargetUrl(project.targetUrl);

    const scan = await Scan.create({
      project: project._id,
      owner: req.user._id,
      targetUrl: validated.normalizedUrl,
      status: "queued",
      progress: {
        percent: 0,
        stage: "Queued for worker",
        currentPage: validated.normalizedUrl,
      },
    });

    enqueueScanJob(scan._id);

    return res.status(202).json({ scan });
  } catch (err) {
    if (
      err.message?.includes("URL") ||
      err.message?.includes("Localhost") ||
      err.message?.includes("Private") ||
      err.message?.includes("resolve") ||
      err.message?.includes("DNS")
    ) {
      return res.status(400).json({ message: err.message });
    }
    return next(err);
  }
}

export async function cancelScan(req, res, next) {
  try {
    const scan = await requestScanCancellation(req.params.scanId, req.user._id);
    if (!scan) {
      return res.status(404).json({ message: "Scan not found" });
    }
    return res.status(200).json({ scan });
  } catch (err) {
    return next(err);
  }
}

export async function listUserScans(req, res, next) {
  try {
    const filter = { owner: req.user._id };
    if (req.query.projectId) {
      filter.project = req.query.projectId;
    }

    const scans = await Scan.find(filter)
      .populate("project", "name targetUrl")
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({ scans });
  } catch (err) {
    return next(err);
  }
}

export async function getScanDetails(req, res, next) {
  try {
    const scan = await Scan.findOne({
      _id: req.params.scanId,
      owner: req.user._id,
    }).populate("project", "name targetUrl");

    if (!scan) {
      return res.status(404).json({ message: "Scan not found" });
    }

    const results = await TestResult.find({ scan: scan._id }).sort({
      createdAt: 1,
    });
    return res.status(200).json({ scan, results });
  } catch (err) {
    return next(err);
  }
}

export async function compareScans(req, res, next) {
  try {
    const { baseScanId, targetScanId } = req.query;
    if (!baseScanId || !targetScanId) {
      return res
        .status(400)
        .json({ message: "Both baseScanId and targetScanId are required" });
    }

    const [baseScan, targetScan] = await Promise.all([
      Scan.findOne({ _id: baseScanId, owner: req.user._id }).populate(
        "project",
        "name targetUrl",
      ),
      Scan.findOne({ _id: targetScanId, owner: req.user._id }).populate(
        "project",
        "name targetUrl",
      ),
    ]);

    if (!baseScan || !targetScan) {
      return res
        .status(404)
        .json({ message: "One or both scans were not found" });
    }

    const [baseResults, targetResults] = await Promise.all([
      TestResult.find({ scan: baseScan._id }).lean(),
      TestResult.find({ scan: targetScan._id }).lean(),
    ]);

    const makeKey = (r) =>
      `${r.category}::${r.viewport}::${r.targetUrl}::${r.name}`;
    const baseMap = new Map(baseResults.map((r) => [makeKey(r), r]));

    const fixed = [];
    const regressed = [];
    const stillFailing = [];
    const added = [];

    for (const curr of targetResults) {
      const prev = baseMap.get(makeKey(curr));
      if (!prev) {
        added.push(curr);
        continue;
      }
      if (prev.status === "failed" && curr.status === "passed") {
        fixed.push({ previous: prev, current: curr });
      } else if (prev.status !== "failed" && curr.status === "failed") {
        regressed.push({ previous: prev, current: curr });
      } else if (prev.status === "failed" && curr.status === "failed") {
        stillFailing.push({ previous: prev, current: curr });
      }
    }

    return res.status(200).json({
      baseScan,
      targetScan,
      deltas: {
        passedDelta:
          (targetScan.summary?.passed || 0) - (baseScan.summary?.passed || 0),
        failedDelta:
          (targetScan.summary?.failed || 0) - (baseScan.summary?.failed || 0),
        warningsDelta:
          (targetScan.summary?.warnings || 0) -
          (baseScan.summary?.warnings || 0),
        durationDeltaMs:
          (targetScan.durationMs || 0) - (baseScan.durationMs || 0),
      },
      fixed,
      regressed,
      stillFailing,
      added,
    });
  } catch (err) {
    return next(err);
  }
}

export async function exportScanReport(req, res, next) {
  try {
    const format = (req.query.format || "json").toLowerCase();
    const scan = await Scan.findOne({
      _id: req.params.scanId,
      owner: req.user._id,
    })
      .populate("project", "name targetUrl")
      .lean();

    if (!scan) {
      return res.status(404).json({ message: "Scan not found" });
    }

    const results = await TestResult.find({ scan: scan._id })
      .sort({ createdAt: 1 })
      .lean();

    if (format === "html") {
      const rowsHtml = results
        .map(
          (r) => `
          <tr>
            <td><strong>${escapeHtml(r.status.toUpperCase())}</strong></td>
            <td>${escapeHtml(r.category)}</td>
            <td>${escapeHtml(r.name)}</td>
            <td>${escapeHtml(r.viewport)}</td>
            <td>${escapeHtml(r.targetUrl)}</td>
            <td>${escapeHtml(r.failureReason || "—")}</td>
            <td>${r.durationMs}ms</td>
          </tr>`,
        )
        .join("");

      const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>TestPilot AI Report - ${escapeHtml(scan.project?.name || scan.targetUrl)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #0b0f19; color: #e2e8f0; padding: 32px; }
    h1 { margin: 0 0 6px; font-size: 22px; }
    .meta { color: #94a3b8; font-size: 13px; margin-bottom: 24px; }
    .cards { display: flex; gap: 12px; margin-bottom: 24px; flex-wrap: wrap; }
    .card { background: #111827; border: 1px solid #1e293b; border-radius: 10px; padding: 14px 18px; min-width: 120px; }
    .card span { display: block; font-size: 11px; color: #94a3b8; }
    .card strong { font-size: 20px; }
    table { width: 100%; border-collapse: collapse; background: #111827; border: 1px solid #1e293b; font-size: 12px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid #1e293b; vertical-align: top; }
    th { background: #090d16; color: #94a3b8; }
  </style>
</head>
<body>
  <h1>TestPilot AI — Automated QA Report</h1>
  <div class="meta">Project: ${escapeHtml(scan.project?.name || "N/A")} · Target: ${escapeHtml(scan.targetUrl)} · Executed: ${new Date(scan.createdAt).toLocaleString()}</div>
  <div class="cards">
    <div class="card"><span>Total Checks</span><strong>${scan.summary?.totalTests || 0}</strong></div>
    <div class="card"><span>Passed</span><strong>${scan.summary?.passed || 0}</strong></div>
    <div class="card"><span>Failed</span><strong>${scan.summary?.failed || 0}</strong></div>
    <div class="card"><span>Warnings</span><strong>${scan.summary?.warnings || 0}</strong></div>
    <div class="card"><span>Duration</span><strong>${((scan.durationMs || 0) / 1000).toFixed(1)}s</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Status</th>
        <th>Category</th>
        <th>Check Name</th>
        <th>Viewport</th>
        <th>Target URL</th>
        <th>Failure / Note</th>
        <th>Time</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;

      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="testpilot-report-${scan._id}.html"`,
      );
      return res.status(200).send(html);
    }

    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="testpilot-report-${scan._id}.json"`,
    );
    return res
      .status(200)
      .send(
        JSON.stringify(
          { exportedAt: new Date().toISOString(), scan, results },
          null,
          2,
        ),
      );
  } catch (err) {
    return next(err);
  }
}

export async function runScanAiAnalysis(req, res, next) {
  try {
    const scan = await Scan.findOne({
      _id: req.params.scanId,
      owner: req.user._id,
    }).populate("project", "name targetUrl");

    if (!scan) {
      return res.status(404).json({ message: "Scan not found" });
    }

    const results = await TestResult.find({ scan: scan._id }).sort({
      createdAt: 1,
    });
    const insights = await analyzeScanSummary(scan, results);
    scan.aiInsights = insights;
    await scan.save();

    const updatedResults = [];
    for (const r of results) {
      if (r.status === "failed" || r.status === "warning") {
        r.aiAnalysis = await analyzeTestResult(r);
        await r.save();
      }
      updatedResults.push(r);
    }

    return res.status(200).json({ scan, results: updatedResults });
  } catch (err) {
    return next(err);
  }
}

export async function runSingleResultAiAnalysis(req, res, next) {
  try {
    const scan = await Scan.findOne({
      _id: req.params.scanId,
      owner: req.user._id,
    });
    if (!scan) {
      return res.status(404).json({ message: "Scan not found" });
    }

    const result = await TestResult.findOne({
      _id: req.params.resultId,
      scan: scan._id,
    });
    if (!result) {
      return res.status(404).json({ message: "Test result not found" });
    }

    result.aiAnalysis = await analyzeTestResult(result);
    await result.save();

    return res.status(200).json({ result });
  } catch (err) {
    return next(err);
  }
}

export async function deleteScan(req, res, next) {
  try {
    const scan = await Scan.findOne({
      _id: req.params.scanId,
      owner: req.user._id,
    });
    if (!scan) {
      return res.status(404).json({ message: "Scan not found" });
    }

    await Promise.all([
      TestResult.deleteMany({ scan: scan._id }),
      TestCase.deleteMany({ scan: scan._id }),
      Scan.deleteOne({ _id: scan._id }),
    ]);

    return res.status(200).json({ message: "Scan deleted", id: scan._id });
  } catch (err) {
    return next(err);
  }
}