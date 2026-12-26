import mongoose from "mongoose";

const scanSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetUrl: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["queued", "running", "completed", "failed", "cancelled"],
      default: "queued",
    },
    progress: {
      percent: { type: Number, default: 0 },
      stage: { type: String, default: "Queued" },
      currentPage: { type: String, default: "" },
    },
    cancelRequested: {
      type: Boolean,
      default: false,
    },
    summary: {
      pagesTested: { type: Number, default: 0 },
      totalTests: { type: Number, default: 0 },
      passed: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
      warnings: { type: Number, default: 0 },
      consoleErrors: { type: Number, default: 0 },
      networkErrors: { type: Number, default: 0 },
    },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    durationMs: { type: Number, default: 0 },
    errorMessage: { type: String, default: "" },
    aiInsights: {
      summary: { type: String, default: "" },
      healthScore: { type: Number, default: null },
      topPriorities: { type: [String], default: [] },
      recommendedTests: { type: [String], default: [] },
      source: { type: String, default: "" },
      analyzedAt: { type: Date, default: null },
    },
    
  },
  { timestamps: true },
);

export const Scan = mongoose.model("Scan", scanSchema);
