import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import SuggestedQuestions from "./SuggestedQuestions.jsx";
import { modeShort } from "../lib/format.js";

export default function ChatPanel({ messages, sending, onSend, suggested, compact = false, onHandoff }) {
  const [draft, setDraft] = useState("");
  const endRef = useRef(null);
  useEffect(() => { const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; const box = endRef.current?.parentElement; if (box) box.scrollTo({ top: box.scrollHeight, behavior: reduced ? "auto" : "smooth" }); }, [messages, sending]);

  const submit = (e) => { e.preventDefault(); if (draft.trim()) { onSend(draft); setDraft(""); } };

  return (
    <div className={`chat-panel ${compact ? "compact" : ""}`}>
      <div className="chat-scroll" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`bubble-row ${m.role}`}>
            {m.role === "assistant" && <span className="avatar" aria-hidden="true">N</span>}
            <div className={`bubble ${m.error ? "error" : ""}`}>
              <p>{m.text}</p>
              {m.role === "assistant" && m.mode && (<>
                <button type="button" className="copy-btn" aria-label="Copy answer" onClick={() => navigator.clipboard?.writeText(m.text)}>Copy</button><span className="bubble-meta">{modeShort(m.mode)}{m.topic ? ` · ${m.topic}` : ""}{m.answered === false ? " · unanswered — logged for the team" : ""}</span></>
              )}
            </div>
          </div>
        ))}
        {sending && <div className="bubble-row assistant"><span className="avatar">N</span><div className="bubble typing"><span /><span /><span /></div></div>}
        <div ref={endRef} />
      </div>
      {!compact && <SuggestedQuestions questions={suggested} onPick={onSend} disabled={sending} />}
      <form className="chat-input" onSubmit={submit}>
        <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Ask about hours, services, sample prices…" aria-label="Your question" maxLength={1000} />
        <span className="char-count" aria-hidden="true">{draft.length}/1000</span><button className="btn primary icon-btn" disabled={sending || !draft.trim()} aria-label="Send message"><Icon name="send" size={17} /></button>
      </form>
      {onHandoff && <button className="btn ghost handoff-btn" onClick={onHandoff}><Icon name="user" size={15} /> Talk to a human instead</button>}
    </div>
  );
}
