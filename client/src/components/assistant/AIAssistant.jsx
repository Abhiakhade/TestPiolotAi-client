import { memo, useCallback, useEffect, useState } from "react";
import ChatPanel from "./ChatPanel";
import Robot3D from "./Robot3D";
import { sendAssistantMessage } from "../../services/aiAssistantService";

const INITIAL_MESSAGES = [
  {
    id: "welcome",
    role: "assistant",
    text: "Hi! I'm TestPilot QA Bot. Ask about scan stages, screenshots, or reports.",
  },
];

const AIAssistant = memo(function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isTabHidden, setIsTabHidden] = useState(
    typeof document !== "undefined" ? document.hidden : false,
  );
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  useEffect(() => {
    const handleVisibility = () => setIsTabHidden(document.hidden);
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const handleSend = useCallback(
    async (text) => {
      const userMsg = {
        id: `${Date.now()}-u`,
        role: "user",
        text,
      };
      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setIsThinking(true);

      try {
        const reply = await sendAssistantMessage({
          message: text,
          history: nextHistory,
        });
        setMessages((prev) => [
          ...prev,
          { id: `${Date.now()}-a`, role: "assistant", text: reply },
        ]);
      } catch (err) {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-e`,
            role: "assistant",
            text:
              err?.message || "Couldn't answer right now. Please try again.",
          },
        ]);
      } finally {
        setIsThinking(false);
      }
    },
    [messages],
  );

  return (
    <div className="fixed right-2 bottom-3 z-50 flex flex-col items-end sm:right-5 sm:bottom-5">
      <ChatPanel
        isOpen={isOpen}
        messages={messages}
        isThinking={isThinking}
        onClose={() => setIsOpen(false)}
        onSend={handleSend}
      />
      <Robot3D
        isOpen={isOpen}
        isThinking={isThinking}
        isPaused={isTabHidden}
        onToggle={() => setIsOpen((prev) => !prev)}
      />
    </div>
  );
});

export default AIAssistant;
