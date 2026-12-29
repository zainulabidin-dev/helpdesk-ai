import { useState } from "react";
import Modal from "./Modal.jsx";
import { api } from "../lib/api.js";

export default function HandoffDialog({ conversationId, onClose, onSaved }) {
  const [form, setForm] = useState({ name: "", email: "", reason: "" });
  const [status, setStatus] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setStatus("saving");
    try {
      await api.createHandoff({ ...form, conversationId });
      setStatus("saved"); onSaved?.();
    } catch (err) { setStatus(err.message); }
  }

  return (
    <Modal title="Talk to a human" onClose={onClose}>
      {status === "saved" ? (
        <div><p className="success">Handoff requested. In a real deployment a team member would pick this conversation up from the admin queue — here it is saved as a demo handoff.</p>
        <button className="btn primary" onClick={onClose}>Done</button></div>
      ) : (
        <form onSubmit={submit} noValidate className="stack">
          <p className="muted">Tell us how to reach you and what you need. Your chat history is attached for the team.</p>
          <label className="field">Name<input value={form.name} onChange={set("name")} placeholder="Your name" /></label>
          <label className="field">Email<input type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" /></label>
          <label className="field">What do you need help with?<textarea rows={3} value={form.reason} onChange={set("reason")} placeholder="Briefly describe your question" /></label>
          {status && status !== "saving" && <p className="form-error" role="alert">{status}</p>}
          <button className="btn primary" disabled={status === "saving"}>{status === "saving" ? "Requesting…" : "Request human handoff"}</button>
        </form>
      )}
    </Modal>
  );
}
