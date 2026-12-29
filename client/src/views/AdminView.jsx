import { useState } from "react";
import AnalyticsPanel from "../components/AnalyticsPanel.jsx";
import FaqManager from "../components/FaqManager.jsx";
import LoginForm from "../components/LoginForm.jsx";
import ModeBanner from "../components/ModeBanner.jsx";
import { api } from "../lib/api.js";

export default function AdminView({ hd }) {
  const [tab, setTab] = useState("analytics");
  const onFaqChanged = async () => {
    await hd.refreshAdmin();
    const { faqs } = await api.faqs();
    hd.setFaqs(faqs);
  };

  // Login gate: anonymous visitors never see staff data (API enforces 401).
  if (!hd.user) {
    return (
      <div className="stack">
        <div className="card-head"><h2>Admin dashboard</h2></div>
        <ModeBanner health={hd.health} />
        <LoginForm onLogin={hd.login} />
      </div>
    );
  }

  const isAdmin = hd.user.role === "admin";
  return (
    <div className="stack">
      <div className="card-head"><h2>Admin dashboard</h2>
        <div className="row">
          <button className={`btn ${tab === "analytics" ? "primary" : "ghost"}`} onClick={() => setTab("analytics")}>Analytics</button>
          {isAdmin && (
            <button className={`btn ${tab === "faqs" ? "primary" : "ghost"}`} onClick={() => setTab("faqs")}>FAQ manager</button>
          )}
          <button className="btn ghost" onClick={() => hd.refreshAdmin()}>Refresh</button>
          <button className="btn ghost" onClick={() => hd.logout()}>Log out</button>
        </div>
      </div>
      <ModeBanner health={hd.health} />
      <p className="muted">
        Signed in as {hd.user.name} ({hd.user.email}) · role: <strong>{hd.user.role}</strong>
        {hd.user.demo && " · labelled demo account"}
        {!isAdmin && " · read-only: FAQ and lead changes need an admin."}
      </p>
      {tab === "analytics" || !isAdmin
        ? <AnalyticsPanel analytics={hd.analytics} leads={hd.leads} handoffs={hd.handoffs}
            canManageLeads={isAdmin} onLeadChanged={hd.refreshAdmin} />
        : <FaqManager faqs={hd.allFaqs} onChanged={onFaqChanged} />}
    </div>
  );
}
