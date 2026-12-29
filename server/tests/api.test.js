import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";
import { makeService } from "./helpers.js";

async function withServer(fn) {
  const { service, config } = await makeService({});
  const server = createApp(service, config).listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  try { await fn(base); } finally { server.close(); }
}
const post = (base, path, body) => fetch(`${base}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

test("API health, business, chat, lead, handoff, analytics flow", async () => {
  await withServer(async (base) => {
    const health = await (await fetch(`${base}/health`)).json();
    assert.equal(health.mode, "demo-fallback");
    assert.match(health.modeLabel, /Demo fallback/);

    const biz = await (await fetch(`${base}/business`)).json();
    assert.equal(biz.business.fictional, true);

    const chat = await (await post(base, "/chat", { message: "Do you treat children?" })).json();
    assert.equal(chat.mode, "demo-fallback");
    assert.equal(chat.answered, true);

    const badLead = await post(base, "/leads", { name: "", email: "bad", message: "" });
    assert.equal(badLead.status, 400);
    const lead = await post(base, "/leads", { name: "Test Visitor", email: "t@example.com", message: "Please contact me" });
    assert.equal(lead.status, 201);

    const handoff = await post(base, "/handoffs", { conversationId: chat.conversationId, reason: "Human please" });
    assert.equal(handoff.status, 201);

    const { analytics } = await (await fetch(`${base}/analytics`)).json();
    assert.ok(analytics.totalQuestions >= 2);
    assert.ok(analytics.handoffs >= 1);

    const { conversations } = await (await fetch(`${base}/conversations`)).json();
    assert.ok(conversations.length >= 2);
    const reopened = await (await fetch(`${base}/conversations/${chat.conversationId}`)).json();
    assert.equal(reopened.conversation.messages.length, 2);

    const empty = await post(base, "/chat", { message: "  " });
    assert.equal(empty.status, 400);
    assert.equal((await fetch(`${base}/nope`)).status, 404);
  });
});

test("API FAQ admin CRUD", async () => {
  await withServer(async (base) => {
    const created = await (await post(base, "/faqs", { question: "Is wheelchair access available?", answer: "Yes, step-free access is available in this sample scenario.", category: "Visiting", keywords: ["wheelchair", "access"] })).json();
    const id = created.faq.id;
    const toggled = await (await fetch(`${base}/faqs/${id}/toggle`, { method: "PATCH" })).json();
    assert.equal(toggled.faq.active, false);
    const del = await fetch(`${base}/faqs/${id}`, { method: "DELETE" });
    assert.equal(del.status, 200);
  });
});
