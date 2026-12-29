import ConversationList from "../components/ConversationList.jsx";

export default function HistoryView({ hd, goChat, goAdmin }) {
  // Conversation history is staff-only (visitor data).
  if (!hd.user) {
    return (
      <div className="stack narrow">
        <h2>Conversation history</h2>
        <p className="muted">History is staff-only. Sign in on the Admin tab to reopen conversations.</p>
        <div className="row"><button className="btn primary" onClick={goAdmin}>Go to admin sign in</button></div>
      </div>
    );
  }
  return (
    <div className="stack narrow">
      <h2>Conversation history</h2>
      <p className="muted">Reopen any conversation to continue where you left off. Demo history resets when the in-memory store restarts.</p>
      <ConversationList conversations={hd.conversations} activeId={hd.conversationId}
        onNew={() => { hd.newConversation(); goChat(); }}
        onOpen={async (id) => { await hd.reopen(id); goChat(); }} />
    </div>
  );
}
