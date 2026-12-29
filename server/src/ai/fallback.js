// Local FAQ-matching fallback used when no GEMINI_API_KEY is configured or
// the Gemini call fails. This is keyword matching, NOT live AI — every
// response produced here is labelled demo-fallback by the service layer.
import { tokenize } from "../utils/text.js";

export function scoreFaq(message, faq) {
  const tokens = new Set(tokenize(message));
  if (!tokens.size) return 0;
  let score = 0;
  for (const kw of faq.keywords || []) if (tokens.has(kw.toLowerCase())) score += 3;
  for (const w of tokenize(faq.question)) if (tokens.has(w)) score += 2;
  for (const w of tokenize(faq.category)) if (tokens.has(w)) score += 1;
  // Exact phrase bonus for multi-word keywords/questions.
  const lower = message.toLowerCase();
  if ((faq.keywords || []).some((k) => k.includes(" ") && lower.includes(k.toLowerCase()))) score += 4;
  return score;
}

export function matchFaq(message, faqs) {
  const active = faqs.filter((f) => f.active !== false);
  let best = null;
  for (const faq of active) {
    const score = scoreFaq(message, faq);
    if (!best || score > best.score) best = { faq, score };
  }
  // Require a meaningful overlap so unrelated questions are honestly
  // reported as unanswered instead of matched to a random FAQ.
  if (!best || best.score < 3) return null;
  return best;
}

export function fallbackReply(message, faqs, business) {
  const match = matchFaq(message, faqs);
  if (match) {
    return { answered: true, text: match.faq.answer, topic: match.faq.category, matchedFaqId: match.faq.id, score: match.score };
  }
  return {
    answered: false, topic: "Unanswered", matchedFaqId: null, score: 0,
    text: `I don't have an answer for that in the ${business.name} knowledge base yet. You can leave your details in the lead form, or request a human handoff and the team will follow up.`,
  };
}
