import apiClient from "../api/client";

const FALLBACK_REPLIES = [
  "I can help you trace broken routes, review SSRF rules, inspect console errors, or explain scan reports.",
  "Open a scan from Workspace or ask me what a Playwright failure or status code means.",
  "Try checking the Network tab and server stage logs first if a discovery run pauses.",
];

export async function sendAssistantMessage({ message, history = [] }) {
  const trimmed = String(message || "").trim();
  if (!trimmed) {
    throw new Error("Please enter a question first.");
  }

  try {
    const response = await apiClient.post("/assistant/chat", {
      message: trimmed,
      history: history.slice(-8),
    });

    const reply =
      response?.data?.reply ||
      response?.data?.message ||
      response?.data?.answer;

    if (typeof reply === "string" && reply.trim()) {
      return reply.trim();
    }
  } catch {
    // Fall back to a lightweight local QA response when the chat endpoint is offline.
  }

  const lower = trimmed.toLowerCase();
  if (lower.includes("ssrf") || lower.includes("url")) {
    return "URL validation blocks loopback, private IP ranges, and malformed schemes before Playwright crawls your site.";
  }
  if (
    lower.includes("export") ||
    lower.includes("doc") ||
    lower.includes("report")
  ) {
    return "You can export completed scan evidence as DOC, HTML, or JSON from the scan results panel.";
  }
  if (
    lower.includes("socket") ||
    lower.includes("live") ||
    lower.includes("hang")
  ) {
    return "Check Socket.IO connection status and confirm the backend scan worker has not hit a stage timeout.";
  }

  return FALLBACK_REPLIES[trimmed.length % FALLBACK_REPLIES.length];
}
