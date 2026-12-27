// client/src/components/assistant/AIAssistant.jsx
import {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bot } from "lucide-react";
import ChatPanel from "./ChatPanel";
import {
  clearAssistantHistory,
  loadAssistantHistory,
  saveAssistantHistory,
  sendAssistantMessage,
} from "../../services/aiAssistantService";

const Robot3D = lazy(() => import("./Robot3D"));

const GREETING_MS = 9000;
const GREETING_TEXT = "Hi! I'm TestPilot AI. Need help testing your website?";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

// Checked once per page load, so we don't create a throwaway canvas on every mount.
let webglSupportCache = null;
function supportsWebGL() {
  if (webglSupportCache !== null) return webglSupportCache;
  try {
    const canvas = document.createElement("canvas");
    webglSupportCache = Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    webglSupportCache = false;
  }
  return webglSupportCache;
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia?.(REDUCED_MOTION_QUERY).matches);
}

function formatTime() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function makeId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function RobotFallbackBadge({ hasUnread }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center rounded-full border border-cyan-400/40 bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-cyan-300 shadow-[0_12px_32px_rgba(37,99,235,0.35)]">
      <Bot className="h-7 w-7 sm:h-10 sm:w-10" />
      {hasUnread && (
        <span className="absolute top-1.5 right-1.5 h-3 w-3 rounded-full bg-cyan-300 ring-2 ring-slate-950 animate-ping" />
      )}
    </div>
  );
}

export default function AIAssistant() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [pulseAck, setPulseAck] = useState(0);
  const [messages, setMessages] = useState(() => loadAssistantHistory());
  const [isTyping, setIsTyping] = useState(false);
  const [hasNotification, setHasNotification] = useState(true);
  const [showGreeting, setShowGreeting] = useState(true);
  const [tabHidden, setTabHidden] = useState(() => document.hidden);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  const [webglAvailable, setWebglAvailable] = useState(supportsWebGL);

  const abortRef = useRef(null);
  const lastUserPromptRef = useRef("");
  // Lets async callbacks read the current open state without going stale.
  const openRef = useRef(open);

  const routeLabel = useMemo(() => {
    if (pathname.startsWith("/scans/")) return "Scan Report";
    if (pathname.startsWith("/dashboard")) return "Dashboard";
    return "Landing";
  }, [pathname]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Opening the panel clears the unread state and the greeting bubble.
  useEffect(() => {
    if (open) {
      setHasNotification(false);
      setShowGreeting(false);
    }
  }, [open]);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED_MOTION_QUERY);
    const onMotionChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onMotionChange);

    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const hideGreetingTimer = window.setTimeout(
      () => setShowGreeting(false),
      GREETING_MS,
    );

    return () => {
      mq.removeEventListener?.("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(hideGreetingTimer);
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    saveAssistantHistory(messages);
  }, [messages]);

  const toggleOpen = useCallback(() => {
    setPulseAck((n) => n + 1);
    setOpen((prev) => !prev);
  }, []);

  const closePanel = useCallback(() => setOpen(false), []);

  const handleWebGLLost = useCallback(() => setWebglAvailable(false), []);

  const runPrompt = useCallback(
    async (text, baseHistory) => {
      lastUserPromptRef.current = text;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsTyping(true);

      let result;
      try {
        result = await sendAssistantMessage({
          messages: baseHistory,
          context: { route: pathname, page: routeLabel },
          signal: controller.signal,
        });
      } catch {
        result = {
          ok: false,
          retryable: true,
          error: "Something went wrong. Please try again.",
        };
      }

      // A newer request or Stop has already taken over the typing state.
      if (abortRef.current !== controller) return;
      abortRef.current = null;
      setIsTyping(false);

      if (controller.signal.aborted || result.cancelled) return;

      const replyMsg = {
        id: makeId("a"),
        role: "assistant",
        content: result.ok ? result.reply : result.error,
        isError: !result.ok,
        retryable: Boolean(!result.ok && result.retryable),
        timestamp: formatTime(),
      };

      setMessages((prev) => [...prev, replyMsg]);
      if (!openRef.current) setHasNotification(true);
    },
    [pathname, routeLabel],
  );

  const handleSend = useCallback(
    (text) => {
      const userMsg = {
        id: makeId("u"),
        role: "user",
        content: text,
        timestamp: formatTime(),
      };
      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      return runPrompt(text, nextHistory);
    },
    [messages, runPrompt],
  );

  const handleStop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsTyping(false);
  }, []);

  const handleRetry = useCallback(() => {
    if (!lastUserPromptRef.current || isTyping) return;
    const last = messages[messages.length - 1];
    const base =
      last?.role === "assistant" && last.isError
        ? messages.slice(0, -1)
        : messages;
    setMessages(base);
    runPrompt(lastUserPromptRef.current, base);
  }, [isTyping, messages, runPrompt]);

  const handleClear = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsTyping(false);
    clearAssistantHistory();
    setMessages([]);
  }, []);

  return (
    <>
      <ChatPanel
        open={open}
        messages={messages}
        isTyping={isTyping}
        routeLabel={routeLabel}
        onClose={closePanel}
        onSend={handleSend}
        onStop={handleStop}
        onRetry={handleRetry}
        onClear={handleClear}
      />

      <div className="fixed z-40 right-3 sm:right-6 bottom-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] sm:bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] flex flex-col items-end gap-2">
        <AnimatePresence>
          {showGreeting && !open && (
            <motion.button
              type="button"
              onClick={toggleOpen}
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.95 }}
              className="max-w-[235px] rounded-2xl rounded-br-sm border border-cyan-400/35 bg-[#0d1330]/95 px-3.5 py-2 text-left text-[11px] sm:text-xs font-medium text-cyan-50 shadow-lg shadow-indigo-950/50 backdrop-blur-xl cursor-pointer"
            >
              {GREETING_TEXT}
            </motion.button>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={toggleOpen}
          onPointerEnter={() => setHovered(true)}
          onPointerLeave={() => setHovered(false)}
          aria-expanded={open}
          aria-label={
            open
              ? "Minimize TestPilot AI assistant"
              : "Open TestPilot AI assistant"
          }
          className="group relative h-[32px] w-[32px] sm:h-[96px] sm:w-[96px] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 cursor-pointer"
        >
          <span
            title="TestPilot AI Online"
            className="absolute top-1.5 right-2 z-10 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#090d1f]"
          />

          {hasNotification && !open && !reducedMotion && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-1 rounded-full border border-cyan-300/60 animate-ping opacity-40"
            />
          )}

          {webglAvailable ? (
            <WebGLErrorBoundary
              fallback={<RobotFallbackBadge hasUnread={hasNotification} />}
            >
              <Suspense
                fallback={<RobotFallbackBadge hasUnread={hasNotification} />}
              >
                <Robot3D
                  isOpen={open}
                  isHovered={hovered}
                  isTyping={isTyping}
                  pulseAck={pulseAck}
                  paused={tabHidden}
                  reducedMotion={reducedMotion}
                  onContextLost={handleWebGLLost}
                />
              </Suspense>
            </WebGLErrorBoundary>
          ) : (
            <RobotFallbackBadge hasUnread={hasNotification} />
          )}
        </button>
      </div>
    </>
  );
}
