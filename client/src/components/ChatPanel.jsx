import { useEffect, useRef, useState } from "react";
import Icon from "./Icon.jsx";
import SuggestedQuestions from "./SuggestedQuestions.jsx";
import { modeShort } from "../lib/format.js";

export default function ChatPanel({ messages, sending, onSend, suggested, compact = false, onHandoff }) {
  const [draft, setDraft] = useState("");
  const [copiedId, setCopiedId] = useState(null);
  const [copyFailedId, setCopyFailedId] = useState(null);
  const endRef = useRef(null);
  useEffect(() => { const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; const box = endRef.current?.parentElement; if (box) box.scrollTo({ top: box.scrollHeight, behavior: reduced ? "auto" : "smooth" }); }, [messages, sending]);

  const submit = (e) => { e.preventDefault(); if (draft.trim()) { onSend(draft); setDraft(""); } };

  async function copyAnswer(message) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(message.text);
      } else {
        const field = document.createElement("textarea");
        field.value = message.text;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }
      setCopiedId(message.id);
      setCopyFailedId(null);
      window.setTimeout(() => setCopiedId((current) => current === message.id ? null : current), 1800);
    } catch {
      setCopiedId(null);
      setCopyFailedId(message.id);
    }
  }

  return (
    <div className={`chat-panel ${compact ? "compact" : ""}`}>
      <div className="chat-scroll" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className={`bubble-row ${m.role}`}>
            {m.role === "assistant" && <span className="avatar" aria-hidden="true">N</span>}
            <div className={`bubble ${m.error ? "error" : ""}`}>
              <p>{m.text}</p>
              {m.role === "assistant" && m.mode && (<>
                <button type="button" className="copy-btn" aria-label="Copy answer" onClick={() => copyAnswer(m)}>{copiedId === m.id ? "Copied" : "Copy"}</button>{copyFailedId === m.id && <span className="copy-feedback" role="status">Copy unavailable. Select the answer text to copy it.</span>}<span className="bubble-meta">{modeShort(m.mode)}{m.topic ? ` · ${m.topic}` : ""}{m.answered === false ? " · unanswered — logged for the team" : ""}</span></>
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
