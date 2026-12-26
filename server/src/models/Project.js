import mongoose from "mongoose";

const discoveredPageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    title: { type: String, default: "" },
    statusCode: { type: Number, default: null },
    depth: { type: Number, default: 0 },
    linksCount: { type: Number, default: 0 },
    buttonsCount: { type: Number, default: 0 },
    formsCount: { type: Number, default: 0 },
    discoveredAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const projectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    targetUrl: {
      type: String,
      required: [true, "Target website URL is required"],
      trim: true,
    },
    origin: {
      type: String,
      required: true,
    },
    authorizedToTest: {
      type: Boolean,
      required: [true, "You must confirm authorization to test this website"],
      validate: {
        validator: (v) => v === true,
        message:
          "Authorization confirmation is required before creating a project",
      },
    },
    crawlLimits: {
      maxDepth: { type: Number, default: 2, min: 1, max: 4 },
      maxPages: { type: Number, default: 15, min: 1, max: 50 },
      timeoutMs: { type: Number, default: 15000, min: 5000, max: 30000 },
    },
    discoveryStatus: {
      type: String,
      enum: ["idle", "discovering", "completed", "failed"],
      default: "idle",
    },
    lastDiscoveryError: {
      type: String,
      default: "",
    },
    lastDiscoveredAt: {
      type: Date,
      default: null,
    },
    discoveredPages: {
      type: [discoveredPageSchema],
      default: [],
    },
  },
  { timestamps: true },
);

export const Project = mongoose.model("Project", projectSchema);
