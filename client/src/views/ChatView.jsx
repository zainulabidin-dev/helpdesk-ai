import { useState } from "react";
import ChatPanel from "../components/ChatPanel.jsx";
import HandoffDialog from "../components/HandoffDialog.jsx";
import LeadForm from "../components/LeadForm.jsx";

export default function ChatView({ hd }) {
  const [handoff, setHandoff] = useState(false);
  return (
    <div className="chat-layout">
      <section className="card chat-card">
        <div className="card-head">
          <div><h2>Ask Northbeam</h2><p className="muted">Fictional demo business · sample services &amp; prices</p></div>
          <button className="btn ghost" onClick={hd.newConversation}>New chat</button>
        </div>
        <ChatPanel messages={hd.messages} sending={hd.sending} onSend={hd.send}
          suggested={hd.business?.suggestedQuestions} onHandoff={() => setHandoff(true)} />
      </section>
      <aside className="stack">
        <section className="card">
          <h3>Visit us (sample)</h3>
          <p>{hd.business?.hours}</p><p>{hd.business?.location}</p>
          <p className="muted">{hd.business?.phone}<br />{hd.business?.email}</p>
        </section>
        <LeadForm onSaved={() => hd.refreshAdmin().catch(() => {})} />
      </aside>
      {handoff && <HandoffDialog conversationId={hd.conversationId} onClose={() => setHandoff(false)}
        onSaved={() => hd.refreshAdmin().catch(() => {})} />}
    </div>
  );
}
