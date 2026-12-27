// client/src/components/assistant/AssistantMessage.jsx
import { memo } from "react";
import { Bot, RotateCcw, User } from "lucide-react";

const AssistantMessage = memo(function AssistantMessage({ message, onRetry }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex items-end gap-2.5 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      <div
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border ${
          isUser
            ? "border-cyan-300/35 bg-indigo-600/80 text-white"
            : "border-cyan-400/30 bg-slate-900/90 text-cyan-300"
        }`}
      >
        {isUser ? (
          <User className="h-3.5 w-3.5" />
        ) : (
          <Bot className="h-3.5 w-3.5" />
        )}
      </div>

      <div className="max-w-[84%] space-y-1">
        <div
          className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
            isUser
              ? "rounded-br-sm bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-md shadow-indigo-950/40"
              : message.isError
                ? "rounded-bl-sm border border-rose-400/35 bg-rose-950/65 text-rose-200"
                : "rounded-bl-sm border border-cyan-400/20 bg-slate-900/85 text-slate-100 shadow-inner"
          }`}
        >
          {message.content}
        </div>

        <div
          className={`flex items-center gap-2 px-1 text-[10px] text-slate-400 ${
            isUser ? "justify-end" : "justify-between"
          }`}
        >
          {message.retryable && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 cursor-pointer"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              <span>Retry</span>
            </button>
          )}
          {message.timestamp && <span>{message.timestamp}</span>}
        </div>
      </div>
    </div>
  );
});

export default AssistantMessage;
