# Changelog

## Premium redesign verify & ship — 2026-12-29

- Audited the earlier redesign attempt: already pushed (aa02252) and live with
  byte-identical assets; no duplicate redesign created. This pass gentled the
  3D tilt (9°/8° → 5°/4.5°), paused tilt over a card's own controls and on
  keyboard focus, re-ran tests/build, pushed, redeployed and live-verified
  entrance-animation fill (both → backwards) that was silently overriding
  tilt transforms on animated cards, and live-verified
  (desktop/mobile/reduced-motion, admin auth, honest demo-fallback label).

## Premium UI redesign — 2026-12-29

- Porcelain + midnight aurora concierge identity: glass cards, orbital rings, serif display, pointer parallax, CSS 3D tilt on service/KPI/mode cards, shine micro-interactions, staggered entrances, 320px-safe responsive layout, reduced-motion support. No function, auth or honest AI-mode labelling changed.

## 1.1.0 — 2026-12-29 (Admin auth)

- Admin authentication replicated from SlotDesk: bcryptjs password hashing,
  signed JWT in an httpOnly SameSite=Lax session cookie (Secure in
  production, 12 h), login rate limit (10 attempts / 15 min / IP).
- Roles: `admin` (full access) and `agent` (read-only staff). No public
  registration (`POST /api/auth/register` → 403); signed-in admins create
  accounts via `POST /api/auth/users`.
- Protected: FAQ create/update/toggle/delete and lead update/delete and
  account creation are admin-only; analytics, lead list/read, conversations,
  handoffs and `GET /api/faqs?all=1` are staff-only (401 anonymous, 403
  agent mutations). Public: health, business/services, active FAQ read,
  chat, lead capture, handoff requests.
- New lead endpoints: `GET /api/leads/:id`, `PUT`/`PATCH /api/leads/:id`
  (status new/contacted/qualified/closed), `DELETE /api/leads/:id`.
- Labelled demo accounts seeded in memory: admin@helpdesk.demo /
  demo-admin-123 and agent@helpdesk.demo / demo-agent-123, overridable via
  `DEMO_ADMIN_*` / `DEMO_AGENT_*`, disable with `SEED_DEMO_ACCOUNTS=false`.
  `JWT_SECRET` env for production; ephemeral per-process dev fallback with
  a loud production warning when unset. Users are in-memory only (reset on
  restart/cold start) — documented demo limitation.
- Client: login gate for the admin panel (and history), logout, signed-in
  user/role display, labelled demo credentials with fill buttons, agent
  read-only view, admin lead mark-contacted/delete actions; API calls send
  the session cookie (`credentials: "include"`).
- Tests: 7 new auth tests (anon 401 matrix + public still works, login
  ok/bad + httpOnly cookie + logout, agent role 403s, no public
  registration + admin account creation, lead update/delete flow, login
  rate limit, demo seeding toggle/overrides); existing API tests sign in.
  28 total passing.

## 1.0.0 — 2026-12-29

- Initial release, built locally (not yet deployed).
- Fictional demo business (Northbeam Dental Studio) with 13 seeded FAQs and 6 sample services, clearly labelled as sample data.
- Chat full page + floating widget, suggested questions, conversation history with reopen.
- Lead capture with validation, human handoff requests, admin FAQ manager (add/edit/delete/toggle).
- Analytics: total questions, answered rate, leads, handoffs, top topics, unanswered questions.
- Honest AI modes: live Gemini when `GEMINI_API_KEY` is configured (KB-grounded prompt, `GEMINI_MODEL` default `gemini-2.0-flash`); otherwise clearly labelled demo fallback (local FAQ matching) in UI, `/api/health` and chat responses. Gemini failures fall back with labelling.
- Seeded in-memory store by default; optional MongoDB store via `MONGODB_URI` (not live-tested in this build).
- Server test suite (node:test): fallback matching, unanswered handling, lead/handoff validation, FAQ CRUD, analytics, health mode labelling, Gemini success/failure labelling.

## 2026-12-29 (Universal upgrade)
- Copy-answer button, character count, reduced-motion support; Gemini prompt-injection guard + 15s timeout.

## 2026-12-29 (Gemini readiness + infra)
- Gemini: configurable `GEMINI_TIMEOUT_MS` (default 15000, clamped 1000–60000), one retry on transient errors (429/5xx/network/timeout), blocked/empty responses handled, prompt-marker sanitisation, failure reason logged server-side (never the key); 6 new unit tests (21 total passing).
- Added MIT `LICENSE` and GitHub Actions CI (`.github/workflows/ci.yml`: install, test, check, build). Not pushed/deployed in this change.
