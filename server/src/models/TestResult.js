import mongoose from "mongoose";

const testResultSchema = new mongoose.Schema(
  {
    scan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scan",
      required: true,
      index: true,
    },

    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    testCase: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "TestCase",
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      default: "",
    },

    targetUrl: {
      type: String,
      required: true,
    },

    viewport: {
      type: String,
      enum: ["desktop", "mobile"],
      default: "desktop",
    },

    status: {
      type: String,
      enum: ["passed", "failed", "warning"],
      required: true,
    },

    durationMs: {
      type: Number,
      default: 0,
    },

    failureReason: {
      type: String,
      default: "",
    },

    screenshotUrl: {
      type: String,
      default: "",
    },

    evidence: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // AI Analysis
    aiAnalysis: {
      severity: {
        type: String,
        enum: ["critical", "high", "medium", "low", ""],
        default: "",
      },
      rootCause: {
        type: String,
        default: "",
      },
      suggestedFix: {
        type: String,
        default: "",
      },
      fixSteps: {
        type: [String],
        default: [],
      },
      source: {
        type: String,
        default: "",
      },
      analyzedAt: {
        type: Date,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  },
);

export const TestResult = mongoose.model("TestResult", testResultSchema);
