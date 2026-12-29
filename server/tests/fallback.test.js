import assert from "node:assert/strict";
import test from "node:test";
import { fallbackReply, matchFaq } from "../src/ai/fallback.js";
import { business } from "../src/config/business.js";
import { seedFaqs } from "../src/store/seed.js";

test("fallback matches opening-hours question", () => {
  const r = fallbackReply("What are your opening hours?", seedFaqs, business);
  assert.equal(r.answered, true);
  assert.equal(r.matchedFaqId, "faq-hours");
});

test("fallback matches tooth pain to emergency FAQ", () => {
  const r = fallbackReply("I have bad tooth pain today", seedFaqs, business);
  assert.equal(r.matchedFaqId, "faq-emergency");
});

test("unrelated question is honestly unanswered", () => {
  const r = fallbackReply("Can you fix my car engine and roof?", seedFaqs, business);
  assert.equal(r.answered, false);
  assert.equal(r.matchedFaqId, null);
  assert.match(r.text, /human handoff/);
});

test("inactive FAQs never match", () => {
  const faqs = seedFaqs.map((f) => f.id === "faq-hours" ? { ...f, active: false } : f);
  assert.notEqual(matchFaq("opening hours", faqs)?.faq.id, "faq-hours");
});
