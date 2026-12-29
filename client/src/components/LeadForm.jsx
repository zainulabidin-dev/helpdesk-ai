import { useState } from "react";
import { api } from "../lib/api.js";

const EMPTY = { name: "", email: "", phone: "", message: "" };

export default function LeadForm({ onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [fields, setFields] = useState({});
  const [status, setStatus] = useState(""); // "", "saving", "saved", error text
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setStatus("saving"); setFields({});
    try {
      await api.createLead(form);
      setForm(EMPTY); setStatus("saved"); onSaved?.();
    } catch (err) { setFields(err.fields || {}); setStatus(err.message); }
  }

  const field = (key, label, props = {}) => (
    <label className="field">{label}
      <input value={form[key]} onChange={set(key)} {...props} />
      {fields[key] && <span className="field-error">{fields[key]}</span>}
    </label>
  );

  return (
    <form className="card lead-form" onSubmit={submit} noValidate>
      <h3>Request a callback</h3>
      <p className="muted">Leave your details and the (fictional) front desk will follow up. Demo form — sample data only.</p>
      {field("name", "Your name *", { placeholder: "e.g. Alex Sample", autoComplete: "name" })}
      {field("email", "Email *", { type: "email", placeholder: "you@example.com", autoComplete: "email" })}
      {field("phone", "Phone (optional)", { type: "tel", placeholder: "+1 555 010 2030", autoComplete: "tel" })}
      <label className="field">How can we help? *
        <textarea rows={3} value={form.message} onChange={set("message")} placeholder="e.g. I'd like a check-up next week" />
        {fields.message && <span className="field-error">{fields.message}</span>}
      </label>
      {status === "saved" && <p className="success" role="status">Thanks — your request has been saved as a demo lead.</p>}
      {status && status !== "saving" && status !== "saved" && <p className="form-error" role="alert">{status}</p>}
      <button className="btn primary" disabled={status === "saving"}>{status === "saving" ? "Sending…" : "Send request"}</button>
    </form>
  );
}
