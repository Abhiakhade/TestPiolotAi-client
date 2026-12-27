// client/src/components/assistant/ChatPanel.jsx
import { memo, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Loader2, Send, Sparkles, Square, Trash2, X } from "lucide-react";
import AssistantMessage from "./AssistantMessage";
import { ASSISTANT_QUICK_PROMPTS } from "../../services/aiAssistantService";

const ChatPanel = memo(function ChatPanel({
  open,
  messages,
  isTyping,
  routeLabel,
  onClose,
  onSend,
  onStop,
  onRetry,
  onClear,
}) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const t = window.setTimeout(() => inputRef.current?.focus(), 140);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping, open]);

  function submitDraft() {
    const trimmed = draft.trim();
    if (!trimmed || isTyping) return;
    onSend(trimmed);
    setDraft("");
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitDraft();
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 14, scale: 0.96 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          role="dialog"
          aria-label="TestPilot AI Assistant chat"
          className="fixed z-50 flex flex-col overflow-hidden rounded-3xl border border-cyan-400/25 bg-gradient-to-b from-[#0b1026]/95 via-[#0e1538]/95 to-[#090d1f]/98 text-slate-100 shadow-[0_24px_70px_rgba(2,6,23,0.78)] backdrop-blur-2xl bottom-[calc(env(safe-area-inset-bottom,0px)+5.5rem)] sm:bottom-[calc(env(safe-area-inset-bottom,0px)+8.75rem)] right-3 sm:right-6 left-3 sm:left-auto sm:w-[408px] max-h-[min(72dvh,560px)]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-indigo-400/20 bg-gradient-to-r from-indigo-950/90 via-blue-950/80 to-slate-950/90 px-4 py-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/35 bg-indigo-900/70 text-cyan-300">
                <Bot className="h-4 w-4" />
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0b1026]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-bold text-white truncate">
                    TestPilot AI
                  </h2>
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
                </div>
                <p className="text-[11px] text-cyan-200/80 truncate">
                  Online · {routeLabel || "QA Copilot"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={onClear}
                  title="Clear chat history"
                  aria-label="Clear chat history"
                  className="rounded-xl p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Minimize assistant"
                className="rounded-xl p-1.5 text-slate-300 hover:bg-white/10 hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3"
          >
            {messages.length === 0 && (
              <div className="rounded-2xl border border-indigo-400/20 bg-indigo-950/40 p-3 text-xs text-slate-300">
                Hi! I&apos;m TestPilot AI. Need help testing your website? Pick
                a quick prompt below or type your question.
              </div>
            )}

            {messages.map((msg) => (
              <AssistantMessage
                key={msg.id}
                message={msg}
                onRetry={msg.retryable ? onRetry : undefined}
              />
            ))}

            {isTyping && (
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-cyan-400/20 bg-indigo-950/40 px-3 py-2 text-xs text-cyan-200/90">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
                  <span>TestPilot AI is thinking...</span>
                </span>
                <button
                  type="button"
                  onClick={onStop}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/10 hover:bg-white/20 px-2 py-0.5 text-[11px] text-white cursor-pointer"
                >
                  <Square className="h-2.5 w-2.5 fill-current" />
                  Stop
                </button>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="flex flex-wrap gap-1.5 border-t border-indigo-400/15 bg-slate-950/60 px-3 py-2">
            {ASSISTANT_QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isTyping}
                onClick={() => onSend(prompt)}
                className="rounded-full border border-cyan-400/25 bg-indigo-950/70 hover:bg-indigo-800/70 hover:border-cyan-300/50 disabled:opacity-50 px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-cyan-100 transition cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitDraft();
            }}
            className="flex items-end gap-2 border-t border-indigo-400/20 bg-[#090d1f]/95 p-3"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about scans, bugs, or reports... (Shift+Enter for new line)"
              className="max-h-28 flex-1 resize-none rounded-xl border border-indigo-400/25 bg-slate-900/90 px-3 py-2 text-xs sm:text-sm text-white placeholder-slate-400 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isTyping}
              aria-label="Send message"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-600 text-slate-950 hover:brightness-110 disabled:opacity-45 transition cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </motion.aside>
      )}
    </AnimatePresence>
  );
});

export default ChatPanel;
