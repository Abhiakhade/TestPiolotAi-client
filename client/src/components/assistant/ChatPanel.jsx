import { memo, useCallback, useEffect, useRef, useState } from "react";
import { Bot, Loader2, Send, Sparkles, X } from "lucide-react";

const QUICK_PROMPTS = ["SSRF checks", "Scan failures", "Export reports"];

const ChatPanel = memo(function ChatPanel({
  isOpen,
  messages = [],
  isThinking = false,
  onClose,
  onSend,
}) {
  const [input, setInput] = useState("");
  const endRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "end",
      });
    }
  }, [isOpen, messages.length, isThinking]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleSend = useCallback(
    (text) => {
      const message = text.trim();

      if (!message || isThinking) return;

      setInput("");
      onSend?.(message);
    },
    [isThinking, onSend],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSend(input);
  };

  if (!isOpen) return null;

  return (
    <section
      role="dialog"
      aria-label="TestPilot AI Assistant"
      aria-modal="false"
      className="
        flex w-[min(360px,calc(100vw-24px))]
        max-h-[min(520px,calc(100dvh-110px))]
        flex-col overflow-hidden
        rounded-2xl border border-violet-300/30
        bg-[#FAF8FF]/95
        shadow-2xl shadow-violet-950/20
        backdrop-blur-2xl
        dark:border-white/10
        dark:bg-[#16122E]/95
        dark:shadow-black/50
      "
    >
      {/* Header */}
      <header
        className="
        flex shrink-0 items-center justify-between
        border-b border-violet-950/10
        bg-gradient-to-r from-violet-600/10
        via-indigo-500/10 to-amber-300/10
        px-3.5 py-3
        dark:border-white/10
      "
      >
        <div className="flex items-center gap-2.5">
          <div
            className="
            flex h-9 w-9 items-center justify-center
            rounded-xl bg-gradient-to-br
            from-violet-600 to-indigo-700
            text-amber-200 shadow-md shadow-violet-600/20
          "
          >
            <Bot size={19} />
          </div>

          <div>
            <h3 className="text-xs font-bold text-indigo-950 dark:text-white">
              TestPilot AI
            </h3>

            <div className="mt-0.5 flex items-center gap-1.5">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  isThinking ? "bg-amber-400 animate-pulse" : "bg-emerald-500"
                }`}
              />

              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                {isThinking
                  ? "Analyzing your request..."
                  : "QA Assistant ready"}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close assistant"
          className="
            rounded-lg p-2 text-slate-500
            transition hover:bg-violet-100
            hover:text-violet-700
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-violet-500
            dark:text-slate-300 dark:hover:bg-white/10
          "
        >
          <X size={17} />
        </button>
      </header>

      {/* Messages */}
      <div
        className="
          min-h-0 flex-1 space-y-3 overflow-y-auto
          overscroll-contain px-3.5 py-3
          text-xs
        "
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Chat messages"
      >
        {messages.length === 0 && (
          <div className="flex min-h-32 flex-col items-center justify-center text-center">
            <div
              className="
              mb-3 flex h-11 w-11 items-center justify-center
              rounded-2xl bg-violet-100 text-violet-600
              dark:bg-violet-500/15 dark:text-violet-300
            "
            >
              <Sparkles size={21} />
            </div>

            <p className="text-sm font-semibold text-slate-800 dark:text-white">
              How can I help you?
            </p>

            <p className="mt-1 max-w-[230px] text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
              Ask me about website scans, errors, security checks and test
              reports.
            </p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`
                max-w-[88%] whitespace-pre-wrap break-words
                rounded-2xl px-3 py-2 leading-relaxed
                ${
                  msg.role === "user"
                    ? "rounded-br-md bg-gradient-to-r from-violet-600 to-indigo-700 text-white shadow-sm"
                    : "rounded-bl-md border border-violet-950/10 bg-white/90 text-slate-800 dark:border-white/10 dark:bg-white/5 dark:text-slate-200"
                }
              `}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <Loader2
              size={14}
              className="animate-spin text-violet-600 dark:text-violet-300"
            />
            <span>TestPilot is thinking...</span>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      <div
        className="
        shrink-0 border-t border-violet-950/10
        px-3 py-2 dark:border-white/10
      "
      >
        <p className="mb-2 text-[9px] font-semibold uppercase tracking-wider text-slate-400">
          Suggested questions
        </p>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={isThinking}
              onClick={() => handleSend(prompt)}
              className="
                inline-flex items-center gap-1.5
                rounded-full border border-violet-200
                bg-violet-50 px-2.5 py-1.5
                text-[10px] font-medium text-violet-800
                transition hover:border-violet-400
                hover:bg-violet-100
                disabled:cursor-not-allowed disabled:opacity-50
                dark:border-white/10 dark:bg-white/5
                dark:text-violet-200 dark:hover:bg-white/10
              "
            >
              <Sparkles size={10} className="text-amber-500" />
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Message Input */}
      <form
        onSubmit={handleSubmit}
        className="
          flex shrink-0 items-center gap-2
          border-t border-violet-950/10
          p-3 dark:border-white/10
        "
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask TestPilot anything..."
          aria-label="Message TestPilot AI"
          autoComplete="off"
          className="
            min-w-0 flex-1 rounded-xl
            border border-violet-950/10
            bg-white/80 px-3 py-2.5
            text-xs text-slate-900
            placeholder:text-slate-400
            outline-none transition
            focus:border-violet-500
            focus:ring-2 focus:ring-violet-500/15
            dark:border-white/10 dark:bg-black/25
            dark:text-white
          "
        />

        <button
          type="submit"
          disabled={isThinking || !input.trim()}
          aria-label="Send message"
          className="
            flex h-9 w-9 shrink-0 items-center
            justify-center rounded-xl
            bg-gradient-to-br from-violet-600 to-indigo-700
            text-white shadow-md shadow-violet-600/20
            transition hover:scale-105 hover:brightness-110
            disabled:cursor-not-allowed disabled:opacity-40
            disabled:hover:scale-100
            focus-visible:outline-none
            focus-visible:ring-2 focus-visible:ring-violet-500
          "
        >
          <Send size={15} />
        </button>
      </form>
    </section>
  );
});

export default ChatPanel;
