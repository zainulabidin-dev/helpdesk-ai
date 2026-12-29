import { useState } from "react";
import ChatPanel from "./ChatPanel.jsx";
import Icon from "./Icon.jsx";

// Floating support widget — the same assistant/conversation as the full
// chat page, in the corner of every view.
export default function ChatWidget({ messages, sending, onSend, health }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="widget">
      {open && (
        <section className="widget-card" aria-label="Support chat widget">
          <header>
            <div><strong>Northbeam assistant</strong><small>{health?.mode === "gemini" ? "Live Gemini mode" : "Demo fallback mode — local FAQ matching"}</small></div>
            <button className="btn ghost icon-btn" onClick={() => setOpen(false)} aria-label="Close chat widget"><Icon name="x" /></button>
          </header>
          <ChatPanel messages={messages} sending={sending} onSend={onSend} compact />
        </section>
      )}
      <button className="widget-fab" onClick={() => setOpen(!open)} aria-expanded={open}>
        <Icon name={open ? "x" : "chat"} size={20} /> {open ? "Close" : "Chat with us"}
      </button>
    </div>
  );
}
