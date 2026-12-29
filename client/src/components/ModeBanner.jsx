import Icon from "./Icon.jsx";

// Honest AI-mode labelling: fallback answers are local FAQ matching and are
// never presented as live AI.
export default function ModeBanner({ health }) {
  if (!health) return null;
  const live = health.mode === "gemini";
  return (
    <div className={`mode-banner ${live ? "live" : "fallback"}`} role="status">
      <Icon name="spark" size={16} />
      <span><strong>{live ? "Live Gemini mode" : "Demo fallback mode"}</strong> — {health.modeLabel.replace(/^.*?— /, "")}
      {live && health.model ? ` (model: ${health.model})` : ""}</span>
    </div>
  );
}
