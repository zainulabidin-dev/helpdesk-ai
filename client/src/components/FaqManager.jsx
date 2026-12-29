import { useState } from "react";
import { api } from "../lib/api.js";
import { Empty } from "./StateViews.jsx";

const EMPTY = { question: "", answer: "", category: "General", keywords: "" };

export default function FaqManager({ faqs, onChanged }) {
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError("");
    try {
      if (editingId) await api.updateFaq(editingId, form); else await api.createFaq(form);
      setForm(EMPTY); setEditingId(null); await onChanged();
    } catch (err) { setError(err.fields ? Object.values(err.fields).join(" ") : err.message); }
    finally { setBusy(false); }
  }
  const act = async (fn) => { setError(""); try { await fn(); await onChanged(); } catch (err) { setError(err.message); } };

  return (
    <div className="stack">
      <form className="card stack" onSubmit={submit}>
        <h3>{editingId ? "Edit FAQ" : "Add FAQ to knowledge base"}</h3>
        <label className="field">Question<input value={form.question} onChange={set("question")} placeholder="e.g. Do you offer gift cards?" /></label>
        <label className="field">Answer<textarea rows={3} value={form.answer} onChange={set("answer")} placeholder="The exact answer the assistant should give…" /></label>
        <div className="grid-2 tight">
          <label className="field">Category<input value={form.category} onChange={set("category")} /></label>
          <label className="field">Keywords (comma separated)<input value={form.keywords} onChange={set("keywords")} placeholder="gift, voucher, cards" /></label>
        </div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="row">
          <button className="btn primary" disabled={busy}>{busy ? "Saving…" : editingId ? "Save changes" : "Add FAQ"}</button>
          {editingId && <button type="button" className="btn ghost" onClick={() => { setEditingId(null); setForm(EMPTY); }}>Cancel edit</button>}
        </div>
      </form>

      <section className="card">
        <h3>Knowledge base ({faqs.length})</h3>
        {!faqs.length ? <Empty title="No FAQs yet" hint="Add your first FAQ above." /> : (
          <ul className="faq-admin-list">
            {faqs.map((f) => (
              <li key={f.id} className={f.active === false ? "inactive" : ""}>
                <div>
                  <strong>{f.question}</strong> <span className="badge">{f.category}</span>
                  {f.active === false && <span className="badge warn">inactive</span>}
                  <p className="muted">{f.answer}</p>
                  {!!f.keywords?.length && <p className="muted small">Keywords: {f.keywords.join(", ")}</p>}
                </div>
                <div className="row">
                  <button className="btn ghost" onClick={() => { setEditingId(f.id); setForm({ question: f.question, answer: f.answer, category: f.category, keywords: (f.keywords || []).join(", ") }); }}>Edit</button>
                  <button className="btn ghost" onClick={() => act(() => api.toggleFaq(f.id))}>{f.active === false ? "Activate" : "Deactivate"}</button>
                  <button className="btn ghost danger" onClick={() => { if (window.confirm("Delete this FAQ?")) act(() => api.deleteFaq(f.id)); }}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
