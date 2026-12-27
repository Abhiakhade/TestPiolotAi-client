// client/src/components/home/HomeAiAgentBar.jsx
import { memo, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  Loader2,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";

const QUICK_PROMPTS = [
  "How does Playwright discovery work?",
  "Is localhost or private IP allowed?",
  "Which export formats can I share?",
  "How do I delete a project or scan?",
];

function buildAgentReply(query) {
  const q = query.toLowerCase();

  if (
    q.includes("discover") ||
    q.includes("crawl") ||
    q.includes("playwright")
  ) {
    return {
      text: "Discovery validates your target URL first, then uses a headless Playwright crawler to map internal pages, links, buttons, forms, and HTTP status codes within your max depth and page limit.",
      actionLabel: "Open Dashboard",
      to: "/dashboard",
    };
  }

  if (
    q.includes("ssrf") ||
    q.includes("localhost") ||
    q.includes("private") ||
    q.includes("dns")
  ) {
    return {
      text: "TestPilot AI blocks localhost, loopback, and private IP ranges and re-validates DNS before launching the browser so scans stay restricted to authorized public or staging targets.",
    };
  }

  if (
    q.includes("export") ||
    q.includes("doc") ||
    q.includes("word") ||
    q.includes("report")
  ) {
    return {
      text: "From any scan report, you can export Word-compatible .doc files alongside JSON and HTML—automatically named after your project for easy client or team handoffs.",
    };
  }

  if (q.includes("delete") || q.includes("remove") || q.includes("confirm")) {
    return {
      text: "Projects and individual test scans can be removed from the Dashboard using the trash icon, which opens the app-wide glassmorphic confirmation dialog and cleans up related scan records.",
      actionLabel: "Go to Projects",
      to: "/dashboard",
    };
  }

  return {
    text: "TestPilot AI discovers pages, runs background Playwright checks with live Socket.IO progress and screenshots, generates AI root-cause fixes, and exports project-named reports.",
    actionLabel: "Start a Scan",
    to: "/dashboard",
  };
}

const HomeAiAgentBar = memo(function HomeAiAgentBar({ onNavigate }) {
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState(() => [
    {
      id: "welcome",
      role: "agent",
      text: "Ask me how TestPilot AI crawls sites, handles SSRF checks, runs live scans, or exports reports.",
    },
  ]);

  const canSend = useMemo(
    () => input.trim().length > 0 && !thinking,
    [input, thinking],
  );

  function submitPrompt(rawText) {
    const text = String(rawText || "").trim();
    if (!text || thinking) return;

    const userMsg = { id: `u-${Date.now()}`, role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    window.setTimeout(() => {
      const reply = buildAgentReply(text);
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: "agent", ...reply },
      ]);
      setThinking(false);
    }, 240);
  }

  function handleSubmit(e) {
    e.preventDefault();
    submitPrompt(input);
  }

  return (
    <div className="mt-8 rounded-3xl border border-white/80 dark:border-white/10 bg-gradient-to-br from-[#FAF8FF]/95 via-[#F2EEFF]/90 to-[#FEFCE8]/95 dark:from-[#1A1538]/90 dark:via-[#14102E]/90 dark:to-[#1E1938]/90 backdrop-blur-2xl p-5 sm:p-6 shadow-sm shadow-violet-950/5 dark:shadow-black/35">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-[#FEF08A] ring-1 ring-amber-200/50">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-bold text-indigo-950 dark:text-white">
                TestPilot AI Agent
              </h3>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/70 dark:border-amber-300/35 bg-[#FEF9C3]/85 dark:bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-950 dark:text-[#FEF08A]">
                <Sparkles className="h-2.5 w-2.5" />
                Instant Guide
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Quick answers on discovery, security guards, live scans, and
              exports.
            </p>
          </div>
        </div>

        {messages.length > 1 && (
          <button
            type="button"
            onClick={() => setMessages([messages[0]])}
            className="inline-flex items-center gap-1 rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/75 dark:bg-white/5 hover:bg-white dark:hover:bg-white/15 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            <Trash2 className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Quick chips */}
      <div className="flex flex-wrap gap-2 mb-4">
        {QUICK_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => submitPrompt(prompt)}
            className="rounded-xl border border-violet-950/10 dark:border-white/10 bg-white/75 dark:bg-white/[0.04] hover:bg-[#FEF9C3] dark:hover:bg-white/10 px-3 py-1.5 text-[11px] font-medium text-indigo-950 dark:text-slate-200 transition cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation thread */}
      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1 mb-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
              msg.role === "user"
                ? "ml-auto max-w-[85%] bg-violet-700 text-white font-medium"
                : "mr-auto max-w-[92%] border border-violet-950/10 dark:border-white/10 bg-white/85 dark:bg-black/30 text-indigo-950 dark:text-slate-200"
            }`}
          >
            <p>{msg.text}</p>
            {msg.actionLabel && msg.to && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate(msg.to)}
                className="mt-2 inline-flex items-center gap-1 rounded-lg bg-[#FEF08A] px-2.5 py-1 text-[11px] font-semibold text-indigo-950 hover:bg-[#FDE047] transition cursor-pointer"
              >
                <span>{msg.actionLabel}</span>
                <ArrowUpRight className="h-3 w-3" />
              </button>
            )}
          </div>
        ))}
        {thinking && (
          <div className="inline-flex items-center gap-2 rounded-2xl border border-violet-950/10 dark:border-white/10 bg-white/80 dark:bg-black/30 px-3.5 py-2 text-xs text-slate-600 dark:text-slate-300">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-violet-700 dark:text-[#FEF08A]" />
            <span>Thinking...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about Playwright scans, SSRF rules, or .doc exports..."
          className="flex-1 rounded-xl border border-violet-950/15 dark:border-white/15 bg-white/85 dark:bg-black/35 px-3.5 py-2.5 text-xs sm:text-sm text-indigo-950 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:border-violet-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/70 transition"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-700 hover:from-violet-500 hover:to-indigo-600 disabled:opacity-50 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white ring-1 ring-amber-200/50 transition cursor-pointer"
        >
          <Send className="h-3.5 w-3.5 text-[#FEF08A]" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
});

export default HomeAiAgentBar;
