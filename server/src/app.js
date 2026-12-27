import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import fs from "node:fs";
import mongoose from "mongoose";
import routes from "./routes/index.js";
import { SCREENSHOT_ROOT } from "./services/scanQueue.js";
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";


export function createApp(clientOrigin = "http://localhost:5173") {
  const app = express();

  fs.mkdirSync(SCREENSHOT_ROOT, { recursive: true });

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin: clientOrigin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "100kb" }));
  app.use(morgan("dev"));

  app.get("/", (_req, res) => {
    res.status(200).json({ service: "TestPilot AI API", status: "ok" });
  });

  app.get("/api", (_req, res) => {
    res.status(200).json({
      service: "TestPilot AI API",
      status: "ok",
      health: "/api/health",
      routes: ["/api/auth", "/api/projects", "/api/scans"],
    });
  });

  app.get("/api/health", (_req, res) => {
    const dbConnected = mongoose.connection.readyState === 1;
    res.status(dbConnected ? 200 : 503).json({
      status: dbConnected ? "ok" : "degraded",
      database: dbConnected ? "connected" : "disconnected",
      uptimeSeconds: Math.floor(process.uptime()),
    });
  });

  app.use("/uploads/screenshots", express.static(SCREENSHOT_ROOT));
  app.use("/api", routes);
app.use("/api/feedback", feedbackRoutes);
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp(process.env.CLIENT_ORIGIN || "http://localhost:5173");
export default app;
