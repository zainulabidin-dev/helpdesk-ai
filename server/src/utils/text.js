const STOP = new Set("a an the is are do does you your i me my we our can could would should what when where how much many to of for in on at and or if it this that with be have has get".split(" "));
export function tokenize(text = "") {
  return String(text).toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));
}
export function slugId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
