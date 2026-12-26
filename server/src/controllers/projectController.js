import { z } from "zod";
import { Project } from "../models/Project.js";
import { validateSafeTargetUrl } from "../utils/urlSecurity.js";
import { discoverWebsitePages } from "../../../testing-engine/src/discoverWebsite.js";
import { Scan } from "../models/Scan.js";
import { TestCase } from "../models/TestCase.js";
import { TestResult } from "../models/TestResult.js";

const DISCOVERY_HARD_TIMEOUT_MS = 25000;

const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Project name must be at least 2 characters")
    .max(100),
  targetUrl: z.string().trim().min(1, "Target URL is required"),
  authorizedToTest: z.boolean().refine((val) => val === true, {
    message:
      "You must confirm that you own or are authorized to test this website",
  }),
  maxDepth: z.number().int().min(1).max(4).optional().default(2),
  maxPages: z.number().int().min(1).max(50).optional().default(15),
});

function isTargetValidationError(err) {
  return Boolean(
    err?.message?.includes("URL") ||
    err?.message?.includes("Localhost") ||
    err?.message?.includes("Private") ||
    err?.message?.includes("resolve") ||
    err?.message?.includes("DNS"),
  );
}

export async function listProjects(req, res, next) {
  try {
    const rawProjects = await Project.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const projects = rawProjects.map((p) => ({
      ...p,
      discoveredPagesCount: Array.isArray(p.discoveredPages)
        ? p.discoveredPages.length
        : 0,
      discoveredPages: undefined,
    }));

    return res.status(200).json({ projects });
  } catch (err) {
    return next(err);
  }
}

export async function getProjectById(req, res, next) {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    return res.status(200).json({ project });
  } catch (err) {
    return next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || "Invalid project input",
      });
    }

    const { name, targetUrl, authorizedToTest, maxDepth, maxPages } =
      parsed.data;
    const validated = await validateSafeTargetUrl(targetUrl);

    const project = await Project.create({
      owner: req.user._id,
      name,
      targetUrl: validated.normalizedUrl,
      origin: validated.origin,
      authorizedToTest,
      crawlLimits: {
        maxDepth,
        maxPages,
        timeoutMs: 15000,
      },
    });

    return res.status(201).json({ project });
  } catch (err) {
    if (isTargetValidationError(err)) {
      return res.status(400).json({ message: err.message });
    }
    return next(err);
  }
}

export async function runProjectDiscovery(req, res, next) {
  const timerLabel = `discover:${req.params.id}`;
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    }).lean();

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Re-validate target DNS right before launching headless browser
    const validated = await validateSafeTargetUrl(project.targetUrl);

    const markingStarted = await Project.findOneAndUpdate(
      { _id: project._id, owner: req.user._id },
      {
        $set: {
          discoveryStatus: "discovering",
          lastDiscoveryError: "",
        },
      },
      { returnDocument: "after" },
    );

    if (!markingStarted) {
      return res.status(404).json({ message: "Project not found" });
    }

    console.time(timerLabel);
    try {
      const maxPages = Math.min(project.crawlLimits?.maxPages ?? 15, 50);
      const timeoutMs = project.crawlLimits?.timeoutMs ?? 15000;

      const discoveredPages = await Promise.race([
        discoverWebsitePages({
          startUrl: validated.normalizedUrl,
          maxDepth: project.crawlLimits?.maxDepth ?? 2,
          maxPages,
          timeoutMs,
        }),
        new Promise((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  `Discovery timed out after ${DISCOVERY_HARD_TIMEOUT_MS}ms`,
                ),
              ),
            DISCOVERY_HARD_TIMEOUT_MS,
          ),
        ),
      ]);

      const updatedProject = await Project.findOneAndUpdate(
        { _id: project._id, owner: req.user._id },
        {
          $set: {
            discoveredPages,
            discoveryStatus: "completed",
            lastDiscoveredAt: new Date(),
            lastDiscoveryError: "",
          },
        },
        { returnDocument: "after" },
      );

      if (!updatedProject) {
        return res
          .status(404)
          .json({ message: "Project was deleted during discovery" });
      }

      return res.status(200).json({ project: updatedProject });
    } catch (crawlErr) {
      const errorMessage = crawlErr.message || "Discovery run failed";
      console.error(`[Discovery Error ${project._id}]:`, errorMessage);

      const failedProject = await Project.findOneAndUpdate(
        { _id: project._id, owner: req.user._id },
        {
          $set: {
            discoveryStatus: "failed",
            lastDiscoveryError: errorMessage,
          },
        },
        { returnDocument: "after" },
      );

      return res.status(502).json({
        message: `Website discovery failed: ${errorMessage}`,
        ...(failedProject ? { project: failedProject } : {}),
      });
    } finally {
      console.timeEnd(timerLabel);
    }
  } catch (err) {
    if (isTargetValidationError(err)) {
      return res.status(400).json({ message: err.message });
    }
    return next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const setFields = {};

    if (typeof req.body.name === "string" && req.body.name.trim().length >= 2) {
      setFields.name = req.body.name.trim().slice(0, 100);
    }
    if (typeof req.body.authorizedToTest === "boolean") {
      setFields.authorizedToTest = req.body.authorizedToTest;
    }
    if (req.body.maxPages !== undefined) {
      const parsedMax = Number(req.body.maxPages);
      if (Number.isFinite(parsedMax) && parsedMax >= 1 && parsedMax <= 50) {
        setFields["crawlLimits.maxPages"] = parsedMax;
      }
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      Object.keys(setFields).length ? { $set: setFields } : {},
      { returnDocument: "after" },
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    return res.status(200).json({ project });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    await Promise.all([
      TestResult.deleteMany({ project: project._id }),
      TestCase.deleteMany({ project: project._id }),
      Scan.deleteMany({ project: project._id }),
      Project.deleteOne({ _id: project._id }),
    ]);

    return res
      .status(200)
      .json({ message: "Project deleted", id: project._id });
  } catch (err) {
    return next(err);
  }
}
