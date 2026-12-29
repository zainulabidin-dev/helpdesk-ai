import assert from "node:assert/strict";
import test from "node:test";
import { createApp } from "../src/app.js";
import { makeService } from "./helpers.js";

async function withServer(fn, env = {}) {
  const { service, config } = await makeService(env);
  const server = createApp(service, config).listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api`;
  try { await fn(base); } finally { server.close(); }
}
const req = (base, path, { method = "GET", body, cookie } = {}) => fetch(`${base}${path}`, {
  method,
  headers: { "Content-Type": "application/json", ...(cookie ? { Cookie: cookie } : {}) },
  ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
});
const login = (base, email, password) => req(base, "/auth/login", { method: "POST", body: { email, password } });
async function loginCookie(base, email = "admin@helpdesk.demo", password = "demo-admin-123") {
  const res = await login(base, email, password);
  assert.equal(res.status, 200);
  return res.headers.get("set-cookie").split(";")[0];
}

test("anonymous: admin/staff routes 401, public routes still work", async () => {
  await withServer(async (base) => {
    const protectedCalls = [
      ["GET", "/analytics"], ["GET", "/leads"], ["GET", "/leads/some-id"],
      ["PUT", "/leads/some-id"], ["PATCH", "/leads/some-id"], ["DELETE", "/leads/some-id"],
      ["POST", "/faqs"], ["PUT", "/faqs/some-id"], ["PATCH", "/faqs/some-id/toggle"],
      ["DELETE", "/faqs/some-id"], ["GET", "/faqs?all=1"],
      ["GET", "/conversations"], ["GET", "/conversations/some-id"], ["GET", "/handoffs"],
      ["GET", "/auth/me"], ["GET", "/auth/users"], ["POST", "/auth/users"],
    ];
    for (const [method, path] of protectedCalls) {
      const res = await req(base, path, { method, body: method === "GET" || method === "DELETE" ? undefined : {} });
      assert.equal(res.status, 401, `${method} ${path} should be 401, got ${res.status}`);
    }
    // Public surface stays open.
    assert.equal((await req(base, "/health")).status, 200);
    assert.equal((await req(base, "/business")).status, 200);
    const faqs = await (await req(base, "/faqs")).json();
    assert.ok(faqs.faqs.length > 0);
    assert.ok(faqs.faqs.every((f) => f.active !== false));
    const chat = await req(base, "/chat", { method: "POST", body: { message: "What are your opening hours?" } });
    assert.equal(chat.status, 200);
    const lead = await req(base, "/leads", { method: "POST", body: { name: "Public Visitor", email: "p@example.com", message: "Please contact me" } });
    assert.equal(lead.status, 201);
    const handoff = await req(base, "/handoffs", { method: "POST", body: { reason: "Human please" } });
    assert.equal(handoff.status, 201);
  });
});

test("login: bad credentials 401, good demo admin sets httpOnly cookie, me + logout", async () => {
  await withServer(async (base) => {
    assert.equal((await login(base, "admin@helpdesk.demo", "wrong-password")).status, 401);
    assert.equal((await login(base, "nobody@helpdesk.demo", "demo-admin-123")).status, 401);
    assert.equal((await login(base, "not-an-email", "x")).status, 400);

    const res = await login(base, "admin@helpdesk.demo", "demo-admin-123");
    assert.equal(res.status, 200);
    const { user } = await res.json();
    assert.equal(user.email, "admin@helpdesk.demo");
    assert.equal(user.role, "admin");
    assert.equal(user.demo, true);
    assert.equal(user.passwordHash, undefined);

    const setCookie = res.headers.get("set-cookie");
    assert.match(setCookie, /helpdesk_session=/);
    assert.match(setCookie, /HttpOnly/i);
    assert.match(setCookie, /SameSite=Lax/i);
    const cookie = setCookie.split(";")[0];

    const me = await (await req(base, "/auth/me", { cookie })).json();
    assert.equal(me.user.role, "admin");
    assert.equal((await req(base, "/analytics", { cookie })).status, 200);

    assert.equal((await req(base, "/auth/logout", { method: "POST", body: {}, cookie })).status, 200);
    // A forged/garbage cookie is rejected.
    assert.equal((await req(base, "/auth/me", { cookie: "helpdesk_session=garbage" })).status, 401);
  });
});

test("roles: agent is read-only, admin can mutate FAQs and leads", async () => {
  await withServer(async (base) => {
    const agent = await loginCookie(base, "agent@helpdesk.demo", "demo-agent-123");
    const me = await (await req(base, "/auth/me", { cookie: agent })).json();
    assert.equal(me.user.role, "agent");
    // Agent reads staff data…
    assert.equal((await req(base, "/analytics", { cookie: agent })).status, 200);
    const { leads } = await (await req(base, "/leads", { cookie: agent })).json();
    assert.ok(leads.length > 0);
    assert.equal((await req(base, `/leads/${leads[0].id}`, { cookie: agent })).status, 200);
    assert.equal((await req(base, "/faqs?all=1", { cookie: agent })).status, 200);
    // …but cannot mutate or create accounts.
    assert.equal((await req(base, "/faqs", { method: "POST", cookie: agent, body: { question: "Agent question here?", answer: "Agent answer that is long enough." } })).status, 403);
    assert.equal((await req(base, `/leads/${leads[0].id}`, { method: "PATCH", cookie: agent, body: { status: "closed" } })).status, 403);
    assert.equal((await req(base, `/leads/${leads[0].id}`, { method: "DELETE", cookie: agent })).status, 403);
    assert.equal((await req(base, "/auth/users", { method: "POST", cookie: agent, body: { name: "New Person", email: "new@example.com", password: "long-enough-1" } })).status, 403);
  });
});

test("no public registration; admin creates accounts that can sign in", async () => {
  await withServer(async (base) => {
    const register = await req(base, "/auth/register", { method: "POST", body: { name: "Sneaky User", email: "sneak@example.com", password: "long-enough-1", role: "admin" } });
    assert.equal(register.status, 403);
    assert.equal((await login(base, "sneak@example.com", "long-enough-1")).status, 401);

    const admin = await loginCookie(base);
    const created = await req(base, "/auth/users", { method: "POST", cookie: admin, body: { name: "Second Agent", email: "second@example.com", password: "long-enough-1", role: "agent" } });
    assert.equal(created.status, 201);
    const { user } = await created.json();
    assert.equal(user.role, "agent");
    assert.equal(user.passwordHash, undefined);
    // Duplicate email conflicts; weak password is a validation error.
    assert.equal((await req(base, "/auth/users", { method: "POST", cookie: admin, body: { name: "Second Agent", email: "second@example.com", password: "long-enough-1" } })).status, 409);
    assert.equal((await req(base, "/auth/users", { method: "POST", cookie: admin, body: { name: "Weak Pass", email: "weak@example.com", password: "short" } })).status, 400);
    // The new account can sign in; admin session was not switched.
    await loginCookie(base, "second@example.com", "long-enough-1");
    const me = await (await req(base, "/auth/me", { cookie: admin })).json();
    assert.equal(me.user.email, "admin@helpdesk.demo");
    const { users } = await (await req(base, "/auth/users", { cookie: admin })).json();
    assert.ok(users.length >= 3);
    assert.ok(users.every((u) => u.passwordHash === undefined));
  });
});

test("admin lead read/update/delete flow with status validation", async () => {
  await withServer(async (base) => {
    const admin = await loginCookie(base);
    const { lead } = await (await req(base, "/leads", { method: "POST", body: { name: "Lead Person", email: "lead@example.com", message: "Interested in a check-up" } })).json();
    assert.equal(lead.status, "new");
    const read = await (await req(base, `/leads/${lead.id}`, { cookie: admin })).json();
    assert.equal(read.lead.email, "lead@example.com");
    const updated = await (await req(base, `/leads/${lead.id}`, { method: "PATCH", cookie: admin, body: { status: "contacted" } })).json();
    assert.equal(updated.lead.status, "contacted");
    assert.ok(updated.lead.updatedAt);
    assert.equal((await req(base, `/leads/${lead.id}`, { method: "PATCH", cookie: admin, body: { status: "bogus" } })).status, 400);
    assert.equal((await req(base, "/leads/missing-id", { cookie: admin })).status, 404);
    assert.equal((await req(base, `/leads/${lead.id}`, { method: "DELETE", cookie: admin })).status, 200);
    assert.equal((await req(base, `/leads/${lead.id}`, { cookie: admin })).status, 404);
  });
});

test("login rate limit: 10 attempts per 15 minutes per IP, then 429", async () => {
  await withServer(async (base) => {
    for (let i = 0; i < 10; i++) {
      assert.equal((await login(base, "admin@helpdesk.demo", "wrong-password")).status, 401);
    }
    assert.equal((await login(base, "admin@helpdesk.demo", "demo-admin-123")).status, 429);
  });
});

test("SEED_DEMO_ACCOUNTS=false disables demo logins; env overrides demo credentials", async () => {
  await withServer(async (base) => {
    assert.equal((await login(base, "admin@helpdesk.demo", "demo-admin-123")).status, 401);
  }, { SEED_DEMO_ACCOUNTS: "false" });

  await withServer(async (base) => {
    assert.equal((await login(base, "admin@helpdesk.demo", "demo-admin-123")).status, 401);
    await loginCookie(base, "boss@example.com", "custom-demo-pass");
  }, { DEMO_ADMIN_EMAIL: "boss@example.com", DEMO_ADMIN_PASSWORD: "custom-demo-pass" });
});
