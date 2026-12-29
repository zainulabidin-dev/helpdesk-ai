import { useMemo, useState } from "react";
import { Empty } from "../components/StateViews.jsx";

export default function KnowledgeView({ business, faqs, onAsk }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => faqs.filter((f) =>
    `${f.question} ${f.answer} ${f.category}`.toLowerCase().includes(query.toLowerCase())), [faqs, query]);
  const categories = [...new Set(filtered.map((f) => f.category))];

  return (
    <div className="stack">
      <section>
        <h2>Services <span className="badge">sample prices</span></h2>
        <div className="service-grid">
          {business?.services.map((s) => (
            <article className="card service" key={s.id}>
              <h3>{s.name}</h3><p className="price">{s.price}</p>
              <p className="muted">{s.duration}</p><p>{s.summary}</p>
              <button className="btn ghost" onClick={() => onAsk(`Tell me about ${s.name.toLowerCase()}`)}>Ask the assistant</button>
            </article>
          ))}
        </div>
      </section>
      <section className="card">
        <div className="card-head"><h2>Knowledge base</h2>
          <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search FAQs…" aria-label="Search FAQs" /></div>
        {!filtered.length ? <Empty title="No FAQs match your search" hint="Try a different word, or ask the assistant directly." /> :
          categories.map((cat) => (
            <div key={cat}><h3 className="cat-title">{cat}</h3>
              {filtered.filter((f) => f.category === cat).map((f) => (
                <details className="faq-item" key={f.id}><summary>{f.question}</summary><p>{f.answer}</p></details>
              ))}
            </div>
          ))}
      </section>
    </div>
  );
}
