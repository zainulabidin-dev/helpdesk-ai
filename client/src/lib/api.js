const BASE = import.meta.env.VITE_API_BASE || "";

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}/api${path}`, { headers: { "Content-Type": "application/json" }, ...options });
  } catch {
    throw new Error("Could not reach the HelpDesk AI server. Is it running on port 4000?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.fields = data.details?.fields || null;
    throw err;
  }
  return data;
}
const post = (path, body) => request(path, { method: "POST", body: JSON.stringify(body) });

export const api = {
  health: () => request("/health"),
  business: () => request("/business"),
  faqs: (all = false) => request(`/faqs${all ? "?all=1" : ""}`),
  createFaq: (body) => post("/faqs", body),
  updateFaq: (id, body) => request(`/faqs/${id}`, { method: "PUT", body: JSON.stringify(body) }),
  toggleFaq: (id) => request(`/faqs/${id}/toggle`, { method: "PATCH" }),
  deleteFaq: (id) => request(`/faqs/${id}`, { method: "DELETE" }),
  chat: (message, conversationId) => post("/chat", { message, conversationId }),
  conversations: () => request("/conversations"),
  conversation: (id) => request(`/conversations/${id}`),
  createLead: (body) => post("/leads", body),
  leads: () => request("/leads"),
  createHandoff: (body) => post("/handoffs", body),
  handoffs: () => request("/handoffs"),
  analytics: () => request("/analytics"),
};
