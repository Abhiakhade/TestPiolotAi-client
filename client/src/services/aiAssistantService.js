// client/src/services/aiAssistantService.js
import apiClient from "../api/client";

const STORAGE_KEY = "testpilot_assistant_history_v1";
const MAX_STORED_MESSAGES = 40;

export const ASSISTANT_QUICK_PROMPTS = [
  "How do I scan a website?",
  "Explain my scan results.",
  "How can I find bugs?",
  "Help me understand my QA report.",
];

export function loadAssistantHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-MAX_STORED_MESSAGES) : [];
  } catch {
    return [];
  }
}

export function saveAssistantHistory(messages) {
  try {
    const trimmed = Array.isArray(messages)
      ? messages.slice(-MAX_STORED_MESSAGES)
      : [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAssistantHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export async function sendAssistantMessage({ messages, context = {}, signal }) {
  const endpoint = import.meta.env.VITE_AI_ASSISTANT_URL || "/assistant/chat";

  try {
    const { data } = await apiClient.post(
      endpoint,
      {
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        context,
      },
      {
        signal,
        timeout: 25000,
      },
    );

    const replyText =
      data?.reply ||
      data?.message ||
      data?.answer ||
      data?.choices?.[0]?.message?.content;

    if (!replyText || typeof replyText !== "string") {
      return {
        ok: false,
        retryable: true,
        error:
          "The AI assistant returned an empty response. Please try again in a moment.",
      };
    }

    return {
      ok: true,
      reply: replyText.trim(),
      suggestions: Array.isArray(data?.suggestions) ? data.suggestions : [],
    };
  } catch (err) {
    if (err?.name === "CanceledError" || err?.code === "ERR_CANCELED") {
      return { ok: false, cancelled: true, error: "Request stopped." };
    }

    const status = err?.response?.status;
    if (status === 404 || status === 501) {
      return {
        ok: false,
        unavailable: true,
        retryable: false,
        error:
          "AI Assistant backend route isn't connected yet (/api/assistant/chat). You can still run Playwright discoveries, inspect screenshots, and export DOC, HTML, or JSON reports.",
      };
    }

    if (err?.code === "ERR_NETWORK" || !err?.response) {
      return {
        ok: false,
        unavailable: true,
        retryable: true,
        error:
          "Unable to reach the AI Assistant service right now. Check your API connection and retry.",
      };
    }

    return {
      ok: false,
      retryable: true,
      error:
        err?.response?.data?.message ||
        "Couldn't complete that request. Please try again.",
    };
  }
}
