import "dotenv/config";
import http from "node:http";
import mongoose from "mongoose";
import { createApp } from "./app.js";
import { loadAndValidateEnv } from "./config/env.js";
import { connectDatabase } from "./config/db.js";
import { initSocketServer } from "./services/socketHub.js";

const env = loadAndValidateEnv();
const app = createApp(env.clientOrigin);

async function startServer() {
  try {
    await connectDatabase(process.env.MONGODB_URI);
    const httpServer = http.createServer(app);
    initSocketServer(httpServer);

    httpServer.listen(env.port, () => {
      console.log(
        `TestPilot AI backend + Socket.IO listening on http://localhost:${env.port} (AI: ${
          env.hasGeminiKey ? "Gemini + rule-engine" : "rule-engine"
        })`,
      );
    });

    const shutdown = async (signal) => {
      console.log(`\nReceived ${signal}. Closing TestPilot AI server...`);
      httpServer.close(async () => {
        await mongoose.connection.close();
        process.exit(0);
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
}

startServer();
