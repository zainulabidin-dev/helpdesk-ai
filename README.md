# HelpDesk AI

An AI support assistant for a local service business: knowledge-base chat (full page + floating widget), suggested questions, lead capture, human handoff, conversation history, an admin FAQ manager and analytics.

**Live demo:** https://helpdesk-ai-iota.vercel.app (demo fallback mode — see below)

**Demo business:** Northbeam Dental Studio is **fictional**. Every service, price, hour and policy in this project is sample data, labelled as such in the UI and API. It is not a real clinic and gives no medical advice.

## Honest AI modes (read this first)

| Mode | When | Behaviour |
|---|---|---|
| **Demo fallback** (default) | No `GEMINI_API_KEY` set, or the Gemini call fails | Answers come from local FAQ keyword matching. The UI banner, `GET /api/health` (`mode: "demo-fallback"`) and every chat response say: *"Demo fallback mode — add GEMINI_API_KEY for live Gemini answers"*. It never claims to be live AI. |
| **Live Gemini** | `GEMINI_API_KEY` set on the server | The server calls Google Gemini (`generativelanguage.googleapis.com/v1beta`, model from `GEMINI_MODEL`, default `gemini-2.0-flash`) with a prompt grounded in the FAQ knowledge base and service list. Responses are labelled `mode: "gemini"`. |

The key lives only on the server (sent as a header, never to the browser, never logged). If a live call fails, that answer falls back to FAQ matching and is labelled accordingly.

## Features

- Chat full page + floating widget (same conversation), suggested questions, typing indicator
- FAQ/services knowledge base with search (13 seeded FAQs, 6 sample services)
- Lead capture form with client + server validation (name, email, optional phone, message)
- Human handoff request (attaches conversation, marks it `handoff-requested`)
- Conversation history: list, reopen and continue
- Admin (sign-in required): FAQ manager (add / edit / delete / activate-deactivate, keywords, categories), lead status/delete
- Auth: bcrypt passwords + httpOnly JWT session cookie, admin/agent roles, no public registration, login rate limit (10/15 min/IP)
- Analytics: total questions, answered rate, leads, handoffs, top topics, unanswered questions
- Loading, error and empty states throughout; fully responsive

## Stack

React + Vite client · Node + Express API · optional Google Gemini · seeded in-memory store by default, MongoDB-ready (`MONGODB_URI`, Mongoose) · Vercel serverless entry (`api/index.js`) + `vercel.json`, same pattern as SlotDesk.

## Run locally

```bash
cd helpdesk-ai
npm run install:all     # installs server + client dependencies
npm run dev:server      # API on http://localhost:4000  (terminal 1)
npm run dev:client      # UI on http://localhost:5173   (terminal 2, proxies /api)
npm test                # server test suite (node:test)
npm run build           # production client build
```

No key is needed to run the demo — it starts in demo fallback mode.

## Environment variables

See `.env.example` (copy to `server/.env` for local development):

| Variable | Required | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | No | Enables live Gemini answers. Without it: labelled demo fallback. |
| `GEMINI_MODEL` | No | Gemini model id (default `gemini-2.0-flash`). |
| `GEMINI_TIMEOUT_MS` | No | Per-attempt Gemini timeout in ms (default `15000`, clamped 1000–60000). One retry on transient errors (429/5xx/network/timeout), then labelled demo fallback. |
| `MONGODB_URI` | No | Persistence. Without it: seeded in-memory demo store (resets on restart). |
| `PORT` | No | API port (default `4000`). |
| `CLIENT_ORIGIN` | No | CORS origin for local dev (default `http://localhost:5173`). |
| `JWT_SECRET` | **Yes, in production** | Signs the httpOnly admin session cookie. Without it an ephemeral per-process secret is used (loud warning) and logins die on restart/cold start. |
| `SEED_DEMO_ACCOUNTS` | No | `false` disables the labelled demo accounts below. |
| `DEMO_ADMIN_EMAIL` / `DEMO_ADMIN_PASSWORD` | No | Override the demo admin login. |
| `DEMO_AGENT_EMAIL` / `DEMO_AGENT_PASSWORD` | No | Override the demo agent login. |

**Adding the key in Vercel:** Project → Settings → Environment Variables → add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, `MONGODB_URI`) for Production/Preview → redeploy. Never put the key in client code or commit it to git. Also add a long random `JWT_SECRET` there so admin sessions survive cold starts.


## Admin auth

The admin panel is behind a login gate. Passwords are bcrypt-hashed
(bcryptjs); the session is a signed JWT in an **httpOnly, SameSite=Lax**
cookie (Secure in production, 12 h). Login is rate-limited
(10 attempts / 15 min / IP). There is **no public registration** — a
signed-in admin creates accounts via `POST /api/auth/users`.

| Role | Access |
|---|---|
| `admin` | Everything: analytics, leads (read/update/delete), conversations, handoffs, FAQ create/update/toggle/delete, account creation |
| `agent` | Read-only staff: analytics, leads/conversations/handoffs read, inactive FAQs; mutations return 403 |
| anonymous | Health, business/services, active FAQ read, chat, lead capture, handoff request only — staff routes return 401 |

**Labelled demo accounts** (fictional sample data only; override via
`DEMO_ADMIN_*` / `DEMO_AGENT_*` or disable with `SEED_DEMO_ACCOUNTS=false`
before any real deployment):

- Admin: `admin@helpdesk.demo` / `demo-admin-123`
- Agent: `agent@helpdesk.demo` / `demo-agent-123`

Users are stored **in memory only** (even with `MONGODB_URI`): demo
accounts are re-seeded on every start and admin-created accounts reset on
restart/serverless cold start. Set `JWT_SECRET` in production so sessions
survive cold starts; without it an ephemeral secret is used and a warning
is logged. A production build should persist users in the database.

## API

| Endpoint | Access | Description |
|---|---|---|
| `GET /api/health` | Public | Status, store kind, `mode` + `modeLabel`, model (gemini mode only) |
| `GET /api/business` · `GET /api/services` | Public | Fictional demo business + sample services |
| `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me` | Public / session | Sign in (rate-limited, sets httpOnly cookie) / out / current user |
| `POST /api/auth/register` | — | Always 403: public registration is disabled |
| `GET /api/auth/users` · `POST /api/auth/users` | Admin | List / create accounts (role `admin` or `agent`) |
| `POST /api/chat` | Public | `{message, conversationId?}` → reply, mode, answered, topic, conversation |
| `GET /api/conversations` · `GET /api/conversations/:id` | Staff | History list / reopen |
| `POST /api/leads` | Public | Lead capture (validated) |
| `GET /api/leads` · `GET /api/leads/:id` | Staff | Lead list / read |
| `PUT`/`PATCH /api/leads/:id` · `DELETE /api/leads/:id` | Admin | Update (incl. `status`: new/contacted/qualified/closed) / delete |
| `POST /api/handoffs` | Public | Human handoff request |
| `GET /api/handoffs` | Staff | Handoff queue |
| `GET /api/faqs` | Public (active) / Staff (`?all=1` incl. inactive) | Knowledge base read |
| `POST /api/faqs` · `PUT /api/faqs/:id` · `PATCH /api/faqs/:id/toggle` · `DELETE /api/faqs/:id` | Admin | FAQ manager |
| `GET /api/analytics` | Staff | Questions, leads, handoffs, top topics, unanswered |

## Honest demo limits

- Without `GEMINI_API_KEY` there is **no live AI** — keyword FAQ matching only, clearly labelled.
- Without `MONGODB_URI` data is in-memory and resets on restart/cold start. The Mongo store follows the same interface but was **not live-tested** against a real cluster in this build.
- Admin auth is real (bcrypt + httpOnly JWT cookie + roles), but users are **in-memory only** and the seeded demo accounts are public — set `JWT_SECRET`, override/disable demo accounts (`SEED_DEMO_ACCOUNTS=false`) and persist users in a database before using real business data.
- Sample prices/policies are invented; Gemini answers are grounded in the knowledge base but should still be reviewed before real-world use.

## Screenshots

Redesign captures live in [`docs/screenshots/`](docs/screenshots/) (`redesign-desktop-chat.png`, `redesign-mobile.png`, plus earlier chat/knowledge/history/admin views). They show the fictional demo business in clearly labelled demo fallback mode.

## Docs

- [Architecture](docs/ARCHITECTURE.md) · [Deployment](docs/DEPLOYMENT.md) · [Changelog](CHANGELOG.md)
