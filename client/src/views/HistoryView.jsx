import ConversationList from "../components/ConversationList.jsx";

export default function HistoryView({ hd, goChat }) {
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
