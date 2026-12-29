export function fmtDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
export function modeShort(mode) { return mode === "gemini" ? "Live Gemini" : "Demo fallback"; }
