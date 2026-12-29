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

export const ROLES = ["admin", "agent"];
export const LEAD_STATUSES = ["new", "contacted", "qualified", "closed"];

export function validateLoginInput(body = {}) {
  const email = clean(body.email).toLowerCase();
  if (!EMAIL_RE.test(email)) throw badRequest("Please enter a valid email address.", { field: "email" });
  if (typeof body.password !== "string" || body.password.length === 0 || body.password.length > 128) {
    throw badRequest("Password is required.", { field: "password" });
  }
  return { email, password: body.password };
}

// Admin-only account creation (there is no public registration). Role
// defaults to the read-only "agent"; only a signed-in admin may create
// another admin — enforced in AuthService as well as the route.
export function validateCreateUserInput(body = {}) {
  const name = clean(body.name);
  const email = clean(body.email).toLowerCase();
  const role = body.role === undefined ? "agent" : clean(body.role);
  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = "Name must be 2–80 characters.";
  if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
  if (typeof body.password !== "string" || body.password.length < 8 || body.password.length > 128) {
    errors.password = "Password must be 8–128 characters.";
  }
  if (!ROLES.includes(role)) errors.role = `Role must be one of: ${ROLES.join(", ")}.`;
  if (Object.keys(errors).length) throw badRequest("Please fix the highlighted fields.", { fields: errors });
  return { name, email, password: body.password, role };
}

export function validateLeadUpdate(body = {}) {
  const patch = {};
  const errors = {};
  if (body.name !== undefined) {
    patch.name = clean(body.name);
    if (patch.name.length < 2) errors.name = "Please enter a name.";
  }
  if (body.email !== undefined) {
    patch.email = clean(body.email);
    if (!EMAIL_RE.test(patch.email)) errors.email = "Please enter a valid email address.";
  }
  if (body.phone !== undefined) {
    patch.phone = clean(body.phone);
    if (patch.phone && !PHONE_RE.test(patch.phone)) errors.phone = "Please enter a valid phone number.";
  }
  if (body.message !== undefined) {
    patch.message = clean(body.message);
    if (patch.message.length < 5 || patch.message.length > 1000) {
      errors.message = "Message must be 5–1000 characters.";
    }
  }
  if (body.status !== undefined) {
    patch.status = clean(body.status);
    if (!LEAD_STATUSES.includes(patch.status)) {
      errors.status = `Status must be one of: ${LEAD_STATUSES.join(", ")}.`;
    }
  }
  if (Object.keys(errors).length) throw badRequest("Please fix the highlighted fields.", { fields: errors });
  if (!Object.keys(patch).length) throw badRequest("Nothing to update.", { field: "status" });
  return patch;
}
