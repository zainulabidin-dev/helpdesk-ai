import { useState } from "react";
import ChatWidget from "./components/ChatWidget.jsx";
import Icon from "./components/Icon.jsx";
import ModeBanner from "./components/ModeBanner.jsx";
import { ErrorState, Loading } from "./components/StateViews.jsx";
import { useHelpDesk } from "./hooks/useHelpDesk.js";
import AdminView from "./views/AdminView.jsx";
import ChatView from "./views/ChatView.jsx";
import HistoryView from "./views/HistoryView.jsx";
import KnowledgeView from "./views/KnowledgeView.jsx";

const TABS = [
  ["chat", "Assistant", "chat"],
  ["knowledge", "Knowledge base", "book"],
  ["history", "History", "history"],
  ["admin", "Admin", "chart"],
];

export default function App() {
  const hd = useHelpDesk();
  const [tab, setTab] = useState("chat");
  const ask = (q) => { setTab("chat"); hd.send(q); };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand"><span className="brand-mark">H</span>
          <div><strong>HelpDesk AI</strong><small>Northbeam Dental Studio · fictional demo</small></div>
        </div>
        <nav aria-label="Main">
          {TABS.map(([id, label, icon]) => (
            <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
              <Icon name={icon} size={16} /> <span>{label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        <section className="hero">
          <div>
            <h1>Support that answers instantly —<br />and knows when to ask a human.</h1>
            <p>{hd.business?.tagline || "Knowledge-base answers, lead capture and human handoff in one assistant."}</p>
          </div>
          <ModeBanner health={hd.health} />
        </section>

        {hd.loading ? <Loading /> : hd.error ? <ErrorState message={hd.error} onRetry={hd.load} /> : (
          <>
            {tab === "chat" && <ChatView hd={hd} />}
            {tab === "knowledge" && <KnowledgeView business={hd.business} faqs={hd.faqs} onAsk={ask} />}
            {tab === "history" && <HistoryView hd={hd} goChat={() => setTab("chat")} goAdmin={() => setTab("admin")} />}
            {tab === "admin" && <AdminView hd={hd} />}
          </>
        )}
      </main>

      <footer>
        HelpDesk AI demo · Northbeam Dental Studio is a fictional business — all services, prices and policies are sample data.
        {hd.health?.mode !== "gemini" && " Currently in demo fallback mode: answers come from local FAQ matching, not live AI."}
      </footer>

      {!hd.loading && !hd.error && <ChatWidget messages={hd.messages} sending={hd.sending} onSend={hd.send} health={hd.health} />}
    </div>
  );
}
