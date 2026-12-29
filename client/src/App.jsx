import { useEffect, useState } from "react";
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


// Premium motion layer: pointer parallax + 3D tilt + scroll parallax.
// Purely decorative — disabled for reduced-motion and coarse pointers.
function useMotionLayer() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (reduced.matches) return undefined;
    const root = document.documentElement;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => root.style.setProperty("--scroll", String(window.scrollY)));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (!fine.matches) return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
    let tiltEl = null;
    const resetTilt = () => { tiltEl?.classList.remove("tilting"); tiltEl = null; };
    const onMove = (e) => {
      root.style.setProperty("--px", String((e.clientX / window.innerWidth - 0.5) * 2));
      root.style.setProperty("--py", String((e.clientY / window.innerHeight - 0.5) * 2));
      const el = e.target.closest?.("[data-tilt], .service, .kpi, .mode-banner");
      if (el !== tiltEl) { resetTilt(); tiltEl = el; }
      if (!el) return;
      // Never move a card under its own controls (e.g. service-card button).
      if (e.target.closest?.("button, a, input, select, textarea, summary")) { resetTilt(); return; }
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${x * 100}%`);
      el.style.setProperty("--my", `${y * 100}%`);
      el.style.setProperty("--ry", `${(x - 0.5) * 5}deg`);
      el.style.setProperty("--rx", `${(0.5 - y) * 4.5}deg`);
      el.classList.add("tilting");
    };
    const onLeave = (e) => { if (tiltEl && !tiltEl.contains(e.relatedTarget)) resetTilt(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerout", onLeave);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onLeave);
      cancelAnimationFrame(raf); resetTilt();
    };
  }, []);
}

export default function App() {
  useMotionLayer();
  const hd = useHelpDesk();
  const [tab, setTab] = useState("chat");
  const ask = (q) => { setTab("chat"); hd.send(q); };

  return (
    <div className="app">
      <div className="aurora" aria-hidden="true"><i /><i /><i /><i className="ring r1" /><i className="ring r2" /><i className="ring r3" /></div>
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
          <div className="hero-copy">
            <span className="eyebrow">Northbeam concierge · fictional demo</span>
            <h1>Support that answers instantly —<br />and knows when to <em>ask a human.</em></h1>
            <p>{hd.business?.tagline || "Knowledge-base answers, lead capture and human handoff in one assistant."}</p>
            <div className="hero-chips" aria-label="What this assistant does">
              <span>Knowledge-base grounded</span><span>Lead capture</span><span>Human handoff</span><span>Admin analytics</span>
            </div>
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
