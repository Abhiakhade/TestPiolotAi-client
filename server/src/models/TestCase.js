import mongoose from "mongoose";

const testCaseSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    scan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scan",
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        "page_load",
        "broken_link",
        "button_check",
        "form_check",
        "console_error",
        "network_error",
        "responsive",
      ],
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
  },
  { timestamps: true },
);

export const TestCase = mongoose.model("TestCase", testCaseSchema);
