import assert from "node:assert/strict";
import test from "node:test";
import { makeService } from "./helpers.js";

test("health labels demo fallback mode when no key is configured", async () => {
  const { service } = await makeService({});
  const h = service.health();
  assert.equal(h.mode, "demo-fallback");
  assert.match(h.modeLabel, /Demo fallback mode — add GEMINI_API_KEY/);
  assert.equal(h.model, null);
  assert.equal(h.business.fictional, true);
});

test("health labels gemini mode when a key is configured", async () => {
  const { service } = await makeService({ GEMINI_API_KEY: "test-key-not-real" });
  assert.equal(service.health().mode, "gemini");
  assert.equal(service.health().model, "gemini-2.0-flash");
});

test("chat in fallback mode is labelled and stored in conversation history", async () => {
  const { service } = await makeService({});
  const r = await service.chat({ message: "How much is a cleaning?" });
  assert.equal(r.mode, "demo-fallback");
  assert.match(r.modeLabel, /Demo fallback/);
  assert.equal(r.answered, true);
  const conv = await service.getConversation(r.conversationId);
  assert.equal(conv.messages.length, 2);
  const again = await service.chat({ message: "Do you offer payment plans?", conversationId: r.conversationId });
  assert.equal(again.conversation.messages.length, 4);
});

test("unanswered chat is flagged for analytics", async () => {
  const { service } = await makeService({});
  const r = await service.chat({ message: "Do you sell bicycles and laptops?" });
  assert.equal(r.answered, false);
  const a = await service.analytics();
  assert.ok(a.unanswered >= 1);
  assert.ok(a.unansweredQuestions.some((q) => /bicycles/.test(q.question)));
});

test("gemini success is labelled live; gemini failure falls back honestly", async () => {
  const ok = await makeService({ GEMINI_API_KEY: "test-key-not-real" }, { askGemini: async () => "Grounded Gemini answer." });
  const r1 = await ok.service.chat({ message: "opening hours?" });
  assert.equal(r1.mode, "gemini");
  assert.equal(r1.reply, "Grounded Gemini answer.");

  const bad = await makeService({ GEMINI_API_KEY: "test-key-not-real" }, { askGemini: async () => { throw new Error("boom"); } });
  const r2 = await bad.service.chat({ message: "What are your opening hours?" });
  assert.equal(r2.mode, "demo-fallback");
  assert.match(r2.modeLabel, /live Gemini call failed/);
  assert.equal(r2.answered, true);
});

test("lead validation rejects bad email and short message, accepts valid lead", async () => {
  const { service } = await makeService({});
  await assert.rejects(() => service.createLead({ name: "A", email: "nope", message: "hi" }), /highlighted/);
  const lead = await service.createLead({ name: "Test Visitor", email: "test@example.com", phone: "+1 555 010 2030", message: "Please book me a cleaning." });
  assert.equal(lead.status, "new");
  assert.ok((await service.listLeads()).some((l) => l.id === lead.id));
});

test("handoff request marks conversation and is counted", async () => {
  const { service } = await makeService({});
  const chat = await service.chat({ message: "opening hours?" });
  const h = await service.createHandoff({ conversationId: chat.conversationId, name: "Test", email: "test@example.com", reason: "Prefer a human" });
  assert.equal(h.status, "pending");
  assert.equal((await service.getConversation(chat.conversationId)).status, "handoff-requested");
  assert.equal((await service.analytics()).handoffs, 1);
  await assert.rejects(() => service.createHandoff({ email: "bad" }), /highlighted/);
});

test("FAQ CRUD: create, edit, toggle, delete", async () => {
  const { service } = await makeService({});
  const faq = await service.createFaq({ question: "Do you offer gift cards?", answer: "Yes, sample gift cards are available at reception.", category: "Pricing", keywords: "gift, cards, voucher" });
  assert.deepEqual(faq.keywords, ["gift", "cards", "voucher"]);
  const edited = await service.updateFaq(faq.id, { answer: "Yes, sample gift cards start from $25 at reception." });
  assert.match(edited.answer, /\$25/);
  const off = await service.toggleFaq(faq.id);
  assert.equal(off.active, false);
  assert.ok(!(await service.listFaqs()).some((f) => f.id === faq.id));
  assert.ok((await service.listFaqs({ includeInactive: true })).some((f) => f.id === faq.id));
  await service.deleteFaq(faq.id);
  await assert.rejects(() => service.deleteFaq(faq.id), /not found/i);
  await assert.rejects(() => service.createFaq({ question: "Hi?", answer: "short" }), /highlighted/);
});

test("analytics counts questions, leads, topics and answered rate", async () => {
  const { service } = await makeService({});
  await service.chat({ message: "What are your opening hours?" });
  await service.chat({ message: "How much is teeth whitening?" });
  await service.createLead({ name: "Test Visitor", email: "t@example.com", message: "Booking please" });
  const a = await service.analytics();
  assert.ok(a.totalQuestions >= 3); // 2 new + 1 seeded
  assert.ok(a.leads >= 2); // 1 new + 1 seeded sample lead
  assert.ok(a.topTopics.length >= 1);
  assert.ok(a.answeredRate > 0 && a.answeredRate <= 100);
  assert.equal(a.mode, "demo-fallback");
});
