import { useState } from "react";

// Labelled demo credentials (seeded server-side, overridable via
// DEMO_ADMIN_* / DEMO_AGENT_* env, disable with SEED_DEMO_ACCOUNTS=false).
// These are public demo logins for fictional sample data only.
const DEMO_ADMIN = { email: "admin@helpdesk.demo", password: "demo-admin-123" };
const DEMO_AGENT = { email: "agent@helpdesk.demo", password: "demo-agent-123" };

export default function LoginForm({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [status, setStatus] = useState(""); // "", "saving", or error text
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault(); setStatus("saving");
    try { await onLogin(form.email, form.password); }
    catch (err) { setStatus(err.message); }
  }
  const fillDemo = (creds) => { setForm(creds); setStatus(""); };

  return (
    <form className="card lead-form narrow" onSubmit={submit} noValidate>
      <h3>Admin sign in</h3>
      <p className="muted">
        Analytics, leads, conversation history and the FAQ manager are staff-only.
        There is no public registration — accounts are created by an admin.
      </p>
      <label className="field">Email
        <input type="email" value={form.email} onChange={set("email")}
          placeholder="admin@helpdesk.demo" autoComplete="username" />
      </label>
      <label className="field">Password
        <input type="password" value={form.password} onChange={set("password")}
          placeholder="Your password" autoComplete="current-password" />
      </label>
      {status && status !== "saving" && <p className="form-error" role="alert">{status}</p>}
      <button className="btn primary" disabled={status === "saving"}>
        {status === "saving" ? "Signing in…" : "Sign in"}
      </button>
      <div className="demo-creds">
        <p className="muted small">
          <strong>Demo accounts (fictional sample data only):</strong><br />
          Admin — {DEMO_ADMIN.email} / {DEMO_ADMIN.password} (full access)<br />
          Agent — {DEMO_AGENT.email} / {DEMO_AGENT.password} (read-only)
        </p>
        <div className="row">
          <button type="button" className="btn ghost" onClick={() => fillDemo(DEMO_ADMIN)}>Fill demo admin</button>
          <button type="button" className="btn ghost" onClick={() => fillDemo(DEMO_AGENT)}>Fill demo agent</button>
        </div>
      </div>
    </form>
  );
}
