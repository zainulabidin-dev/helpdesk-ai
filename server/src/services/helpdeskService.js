import { business } from "../config/business.js";
import { FALLBACK_LABEL, GEMINI_LABEL } from "../config/env.js";
import { fallbackReply } from "../ai/fallback.js";
import { askGemini } from "../ai/gemini.js";
import { seedConversations, seedFaqs, seedHandoffs, seedLeads } from "../store/seed.js";
import { notFound } from "../utils/errors.js";
import { slugId } from "../utils/text.js";
import { validateChat, validateFaq, validateHandoff, validateLead, validateLeadUpdate } from "../utils/validation.js";

const now = () => new Date().toISOString();

export class HelpDeskService {
  constructor(store, config, deps = {}) {
    this.store = store;
    this.config = config;
    this.askGemini = deps.askGemini || askGemini; // injectable for tests
    this.business = business;
  }

  async seedIfEmpty() {
    if ((await this.store.list("faqs")).length === 0) {
      for (const f of seedFaqs) await this.store.insert("faqs", f);
      for (const c of seedConversations) await this.store.insert("conversations", c);
      for (const l of seedLeads) await this.store.insert("leads", l);
      for (const h of seedHandoffs) await this.store.insert("handoffs", h);
    }
  }

  health() {
    return {
      status: "ok", service: "helpdesk-ai", store: this.store.kind,
      mode: this.config.mode, modeLabel: this.config.modeLabel,
      model: this.config.mode === "gemini" ? this.config.geminiModel : null,
      business: { name: business.name, fictional: true, demoNotice: business.demoNotice },
    };
  }

  async listFaqs({ includeInactive = false } = {}) {
    const faqs = await this.store.list("faqs");
    return faqs.filter((f) => includeInactive || f.active !== false)
      .sort((a, b) => a.category.localeCompare(b.category) || a.question.localeCompare(b.question));
  }

  async createFaq(body) {
    const data = validateFaq(body);
    const faq = { id: slugId("faq"), active: true, ...data, createdAt: now(), updatedAt: now() };
    return this.store.insert("faqs", faq);
  }

  async updateFaq(id, body) {
    const existing = await this.store.get("faqs", id);
    if (!existing) throw notFound("FAQ not found.");
    const data = validateFaq({ ...existing, ...body });
    return this.store.update("faqs", id, { ...data, updatedAt: now() });
  }

  async toggleFaq(id) {
    const existing = await this.store.get("faqs", id);
    if (!existing) throw notFound("FAQ not found.");
    return this.store.update("faqs", id, { active: existing.active === false, updatedAt: now() });
  }

  async deleteFaq(id) {
    if (!(await this.store.remove("faqs", id))) throw notFound("FAQ not found.");
    return { deleted: true, id };
  }

  async chat(body) {
    const { message, conversationId } = validateChat(body);
    const faqs = await this.listFaqs();
    let mode = "demo-fallback";
    let modeLabel = FALLBACK_LABEL;
    let result;

    if (this.config.mode === "gemini") {
      try {
        const text = await this.askGemini(message, faqs, business, this.config);
        // Still run the matcher so analytics/topic labelling stays grounded.
        const match = fallbackReply(message, faqs, business);
        result = { answered: true, text, topic: match.topic, matchedFaqId: match.matchedFaqId };
        mode = "gemini";
        modeLabel = GEMINI_LABEL;
      } catch (error) {
        // Server-side only; message carries status/reason, never the key.
        console.warn(`Gemini call failed, using demo fallback: ${error.message}`);
        result = fallbackReply(message, faqs, business);
        modeLabel = `${FALLBACK_LABEL} (live Gemini call failed, so local FAQ matching was used)`;
      }
    } else {
      result = fallbackReply(message, faqs, business);
    }

    let conversation = conversationId ? await this.store.get("conversations", conversationId) : null;
    if (!conversation) {
      conversation = { id: slugId("conv"), title: message.slice(0, 60), status: "open", messages: [], createdAt: now(), updatedAt: now() };
      await this.store.insert("conversations", conversation);
    }
    const messages = [
      ...conversation.messages,
      { id: slugId("msg"), role: "user", text: message, at: now() },
      { id: slugId("msg"), role: "assistant", text: result.text, at: now(), mode, topic: result.topic, answered: result.answered, matchedFaqId: result.matchedFaqId },
    ];
    conversation = await this.store.update("conversations", conversation.id, { messages, updatedAt: now() });

    return {
      conversationId: conversation.id, reply: result.text, mode, modeLabel,
      answered: result.answered, topic: result.topic, matchedFaqId: result.matchedFaqId,
      suggestedQuestions: business.suggestedQuestions,
      conversation,
    };
  }

  async listConversations() {
    const all = await this.store.list("conversations");
    return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(({ messages, ...rest }) => ({ ...rest, messageCount: messages.length, lastMessage: messages[messages.length - 1]?.text || "" }));
  }

  async getConversation(id) {
    const c = await this.store.get("conversations", id);
    if (!c) throw notFound("Conversation not found.");
    return c;
  }

  async createLead(body) {
    const data = validateLead(body);
    return this.store.insert("leads", { id: slugId("lead"), ...data, status: "new", createdAt: now() });
  }
  async listLeads() { return (await this.store.list("leads")).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }

  async getLead(id) {
    const lead = await this.store.get("leads", id);
    if (!lead) throw notFound("Lead not found.");
    return lead;
  }

  async updateLead(id, body) {
    const existing = await this.store.get("leads", id);
    if (!existing) throw notFound("Lead not found.");
    const patch = validateLeadUpdate(body);
    return this.store.update("leads", id, { ...patch, updatedAt: now() });
  }

  async deleteLead(id) {
    if (!(await this.store.remove("leads", id))) throw notFound("Lead not found.");
    return { deleted: true, id };
  }

  async createHandoff(body) {
    const data = validateHandoff(body);
    if (data.conversationId) {
      const c = await this.store.get("conversations", data.conversationId);
      if (c) await this.store.update("conversations", c.id, { status: "handoff-requested", updatedAt: now() });
    }
    return this.store.insert("handoffs", { id: slugId("handoff"), ...data, status: "pending", createdAt: now() });
  }
  async listHandoffs() { return (await this.store.list("handoffs")).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }

  async analytics() {
    const [conversations, leads, handoffs, faqs] = await Promise.all([
      this.store.list("conversations"), this.store.list("leads"),
      this.store.list("handoffs"), this.store.list("faqs"),
    ]);
    const assistant = conversations.flatMap((c) => c.messages.filter((m) => m.role === "assistant"));
    const totalQuestions = conversations.reduce((n, c) => n + c.messages.filter((m) => m.role === "user").length, 0);
    const unansweredMsgs = [];
    for (const c of conversations) {
      c.messages.forEach((m, i) => {
        if (m.role === "assistant" && m.answered === false) {
          unansweredMsgs.push({ conversationId: c.id, question: c.messages[i - 1]?.text || "", at: m.at });
        }
      });
    }
    const topicCounts = {};
    for (const m of assistant) if (m.answered && m.topic) topicCounts[m.topic] = (topicCounts[m.topic] || 0) + 1;
    const topTopics = Object.entries(topicCounts).map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count);
    const answered = assistant.filter((m) => m.answered).length;
    return {
      mode: this.config.mode, modeLabel: this.config.modeLabel,
      totalQuestions, totalConversations: conversations.length,
      leads: leads.length, handoffs: handoffs.length,
      answered, unanswered: unansweredMsgs.length,
      answeredRate: assistant.length ? Math.round((answered / assistant.length) * 100) : 0,
      topTopics, unansweredQuestions: unansweredMsgs.slice(-10).reverse(),
      activeFaqs: faqs.filter((f) => f.active !== false).length, totalFaqs: faqs.length,
    };
  }
}
