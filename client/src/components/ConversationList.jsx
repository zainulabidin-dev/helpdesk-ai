import { Empty } from "./StateViews.jsx";
import { fmtDate } from "../lib/format.js";

export default function ConversationList({ conversations, activeId, onOpen, onNew }) {
  return (
    <div className="card">
      <div className="card-head"><h3>Conversation history</h3><button className="btn ghost" onClick={onNew}>New chat</button></div>
      {!conversations.length ? <Empty title="No conversations yet" hint="Ask the assistant a question and it will appear here." /> : (
        <ul className="conv-list">
          {conversations.map((c) => (
            <li key={c.id}>
              <button className={`conv-item ${c.id === activeId ? "active" : ""}`} onClick={() => onOpen(c.id)}>
                <span className="conv-title">{c.title || "Conversation"}</span>
                <span className="muted">{c.messageCount} messages · {fmtDate(c.updatedAt)}{c.status === "handoff-requested" ? " · handoff requested" : ""}</span>
                <span className="conv-last">{c.lastMessage}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
