import KpiCards from "./KpiCards.jsx";
import { Empty } from "./StateViews.jsx";
import { fmtDate } from "../lib/format.js";

export default function AnalyticsPanel({ analytics, leads, handoffs }) {
  if (!analytics) return <Empty title="No analytics yet" hint="Ask a question to generate data." />;
  const max = Math.max(1, ...analytics.topTopics.map((t) => t.count));
  return (
    <div className="stack">
      <KpiCards analytics={analytics} />
      <div className="grid-2">
        <section className="card"><h3>Top topics</h3>
          {!analytics.topTopics.length ? <Empty title="No answered questions yet" /> : analytics.topTopics.map((t) => (
            <div className="bar-row" key={t.topic}><span>{t.topic}</span>
              <div className="bar"><i style={{ width: `${(t.count / max) * 100}%` }} /></div><strong>{t.count}</strong></div>
          ))}
        </section>
        <section className="card"><h3>Unanswered questions</h3>
          <p className="muted">Add these to the knowledge base so the assistant can answer next time.</p>
          {!analytics.unansweredQuestions.length ? <Empty title="Nothing unanswered" hint="Every question so far matched the knowledge base." /> : (
            <ul className="plain-list">{analytics.unansweredQuestions.map((q, i) => <li key={i}>“{q.question}” <span className="muted">· {fmtDate(q.at)}</span></li>)}</ul>
          )}
        </section>
        <section className="card"><h3>Recent leads</h3>
          {!leads.length ? <Empty title="No leads yet" /> : <ul className="plain-list">{leads.slice(0, 6).map((l) => (
            <li key={l.id}><strong>{l.name}</strong> <span className="muted">{l.email} · {fmtDate(l.createdAt)}</span><br />{l.message}</li>))}</ul>}
        </section>
        <section className="card"><h3>Handoff queue</h3>
          {!handoffs.length ? <Empty title="No handoffs requested" /> : <ul className="plain-list">{handoffs.slice(0, 6).map((h) => (
            <li key={h.id}><strong>{h.name || "Anonymous visitor"}</strong> <span className="badge">{h.status}</span><br />
            <span className="muted">{h.email || "no email"} · {fmtDate(h.createdAt)}</span>{h.reason ? <><br />{h.reason}</> : null}</li>))}</ul>}
        </section>
      </div>
    </div>
  );
}
