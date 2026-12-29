import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "../lib/api.js";

const WELCOME = {
  id: "welcome", role: "assistant",
  text: "Hi, I'm the Northbeam Dental Studio assistant (fictional demo business). Ask me about hours, services, sample prices or booking — or tap a suggested question below.",
};

export function useHelpDesk() {
  const [health, setHealth] = useState(null);
  const [business, setBusiness] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [allFaqs, setAllFaqs] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [leads, setLeads] = useState([]);
  const [handoffs, setHandoffs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [messages, setMessages] = useState([WELCOME]);
  const [conversationId, setConversationId] = useState(null);
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Signed-in staff user (admin/agent) or null. Session lives in an
  // httpOnly cookie; /api/auth/me is the source of truth on load.
  const [user, setUser] = useState(null);
  const userRef = useRef(null);
  const applyUser = useCallback((u) => { userRef.current = u; setUser(u); }, []);

  const clearAdmin = useCallback(() => {
    setAnalytics(null); setLeads([]); setHandoffs([]); setAllFaqs([]); setConversations([]);
  }, []);

  // Staff-only data; a no-op for anonymous visitors (the API returns 401).
  const refreshAdmin = useCallback(async () => {
    if (!userRef.current) return;
    const [a, l, h, f, c] = await Promise.all([api.analytics(), api.leads(), api.handoffs(), api.faqs(true), api.conversations()]);
    setAnalytics(a.analytics); setLeads(l.leads); setHandoffs(h.handoffs); setAllFaqs(f.faqs); setConversations(c.conversations);
  }, []);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [h, b, f] = await Promise.all([api.health(), api.business(), api.faqs()]);
      setHealth(h); setBusiness(b.business); setFaqs(f.faqs);
      // Restore an existing session if the cookie is still valid.
      try {
        const { user: me } = await api.me();
        applyUser(me);
        await refreshAdmin();
      } catch { applyUser(null); clearAdmin(); }
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, [applyUser, clearAdmin, refreshAdmin]);

  useEffect(() => { load(); }, [load]);

  const login = useCallback(async (email, password) => {
    const { user: signedIn } = await api.login(email, password);
    applyUser(signedIn);
    await refreshAdmin();
    return signedIn;
  }, [applyUser, refreshAdmin]);

  const logout = useCallback(async () => {
    try { await api.logout(); } finally { applyUser(null); clearAdmin(); }
  }, [applyUser, clearAdmin]);

  const send = useCallback(async (text) => {
    const message = text.trim();
    if (!message || sending) return;
    setSending(true);
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: "user", text: message }]);
    try {
      const r = await api.chat(message, conversationId);
      setConversationId(r.conversationId);
      setMessages((m) => [...m, { id: `a-${Date.now()}`, role: "assistant", text: r.reply, mode: r.mode, answered: r.answered, topic: r.topic }]);
      refreshAdmin().catch(() => {});
    } catch (e) {
      setMessages((m) => [...m, { id: `e-${Date.now()}`, role: "assistant", text: `Sorry — ${e.message}`, error: true }]);
    } finally { setSending(false); }
  }, [conversationId, sending, refreshAdmin]);

  const newConversation = useCallback(() => { setConversationId(null); setMessages([WELCOME]); }, []);

  const reopen = useCallback(async (id) => {
    const { conversation } = await api.conversation(id);
    setConversationId(conversation.id);
    setMessages([WELCOME, ...conversation.messages]);
  }, []);

  return { health, business, faqs, allFaqs, conversations, leads, handoffs, analytics, messages, conversationId, sending, loading, error, user, login, logout, load, refreshAdmin, send, newConversation, reopen, setFaqs };
}
