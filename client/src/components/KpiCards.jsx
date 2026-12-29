export default function KpiCards({ analytics }) {
  if (!analytics) return null;
  const cards = [
    ["Total questions", analytics.totalQuestions],
    ["Answered rate", `${analytics.answeredRate}%`],
    ["Leads captured", analytics.leads],
    ["Human handoffs", analytics.handoffs],
    ["Unanswered", analytics.unanswered],
    ["Conversations", analytics.totalConversations],
  ];
  return <div className="kpi-grid">{cards.map(([label, value]) => (
    <div className="kpi" key={label}><span className="kpi-value">{value}</span><span className="kpi-label">{label}</span></div>
  ))}</div>;
}
