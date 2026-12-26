import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function loadAndValidateEnv() {
  const missing = [];

  if (!process.env.MONGODB_URI) missing.push("MONGODB_URI");
  if (!process.env.JWT_SECRET) missing.push("JWT_SECRET");

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables in server/.env: ${missing.join(", ")}`,
    );
  }

  const port = Number(process.env.PORT) || 5000;
  const maxConcurrentScans = Number(process.env.MAX_CONCURRENT_SCANS) || 2;

  return {
    port,
    nodeEnv: process.env.NODE_ENV || "development",
    clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:5173",

    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,

    screenshotDir:
      process.env.SCREENSHOT_DIR ||
      path.resolve(__dirname, "../../uploads/screenshots"),

    maxConcurrentScans: Math.max(1, maxConcurrentScans),

    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
  };
}
