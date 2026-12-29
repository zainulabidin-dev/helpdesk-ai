import { useState } from "react";
import AnalyticsPanel from "../components/AnalyticsPanel.jsx";
import FaqManager from "../components/FaqManager.jsx";
import ModeBanner from "../components/ModeBanner.jsx";
import { api } from "../lib/api.js";

export default function AdminView({ hd }) {
  const [tab, setTab] = useState("analytics");
  const onFaqChanged = async () => {
    await hd.refreshAdmin();
    const { faqs } = await api.faqs();
    hd.setFaqs(faqs);
  };
  return (
    <div className="stack">
      <div className="card-head"><h2>Admin dashboard</h2>
        <div className="row">
          <button className={`btn ${tab === "analytics" ? "primary" : "ghost"}`} onClick={() => setTab("analytics")}>Analytics</button>
          <button className={`btn ${tab === "faqs" ? "primary" : "ghost"}`} onClick={() => setTab("faqs")}>FAQ manager</button>
          <button className="btn ghost" onClick={() => hd.refreshAdmin()}>Refresh</button>
        </div>
      </div>
      <ModeBanner health={hd.health} />
      <p className="muted">Demo admin — no login in this sample build. Add authentication before using a real business's data.</p>
      {tab === "analytics"
        ? <AnalyticsPanel analytics={hd.analytics} leads={hd.leads} handoffs={hd.handoffs} />
        : <FaqManager faqs={hd.allFaqs} onChanged={onFaqChanged} />}
    </div>
  );
}
