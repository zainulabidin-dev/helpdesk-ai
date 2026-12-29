import { badRequest } from "./errors.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+()\-.\s\d]{7,20}$/;

function clean(v) { return typeof v === "string" ? v.trim() : ""; }

export function validateChat(body = {}) {
  const message = clean(body.message);
  if (!message) throw badRequest("Message is required.", { field: "message" });
  if (message.length > 1000) throw badRequest("Message must be 1000 characters or fewer.", { field: "message" });
  return { message, conversationId: clean(body.conversationId) || null };
}

export function validateLead(body = {}) {
  const lead = { name: clean(body.name), email: clean(body.email), phone: clean(body.phone), message: clean(body.message) };
  const errors = {};
  if (lead.name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(lead.email)) errors.email = "Please enter a valid email address.";
  if (lead.phone && !PHONE_RE.test(lead.phone)) errors.phone = "Please enter a valid phone number.";
  if (lead.message.length < 5) errors.message = "Please tell us briefly how we can help (5+ characters).";
  if (lead.message.length > 1000) errors.message = "Message must be 1000 characters or fewer.";
  if (Object.keys(errors).length) throw badRequest("Please fix the highlighted fields.", { fields: errors });
  return lead;
}

export function validateHandoff(body = {}) {
  const h = { conversationId: clean(body.conversationId) || null, name: clean(body.name), email: clean(body.email), reason: clean(body.reason) };
  const errors = {};
  if (h.email && !EMAIL_RE.test(h.email)) errors.email = "Please enter a valid email address.";
  if (h.reason.length > 500) errors.reason = "Reason must be 500 characters or fewer.";
  if (Object.keys(errors).length) throw badRequest("Please fix the highlighted fields.", { fields: errors });
  return h;
}

export function validateFaq(body = {}, partial = false) {
  const faq = {
    question: clean(body.question), answer: clean(body.answer),
    category: clean(body.category) || "General",
    keywords: Array.isArray(body.keywords) ? body.keywords.map(clean).filter(Boolean).slice(0, 20)
      : clean(body.keywords) ? clean(body.keywords).split(",").map((s) => s.trim()).filter(Boolean).slice(0, 20) : [],
  };
  if (body.active !== undefined) faq.active = Boolean(body.active);
  const errors = {};
  if (!partial || body.question !== undefined) { if (faq.question.length < 5) errors.question = "Question must be at least 5 characters."; }
  if (!partial || body.answer !== undefined) { if (faq.answer.length < 10) errors.answer = "Answer must be at least 10 characters."; }
  if (Object.keys(errors).length) throw badRequest("Please fix the highlighted fields.", { fields: errors });
  return faq;
}
