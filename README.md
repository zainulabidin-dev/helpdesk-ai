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
- Admin: FAQ manager (add / edit / delete / activate-deactivate, keywords, categories)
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

**Adding the key in Vercel:** Project → Settings → Environment Variables → add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, `MONGODB_URI`) for Production/Preview → redeploy. Never put the key in client code or commit it to git.

## API

| Endpoint | Description |
|---|---|
| `GET /api/health` | Status, store kind, `mode` + `modeLabel`, model (gemini mode only) |
| `GET /api/business` · `GET /api/services` | Fictional demo business + sample services |
| `POST /api/chat` | `{message, conversationId?}` → reply, mode, answered, topic, conversation |
| `GET /api/conversations` · `GET /api/conversations/:id` | History list / reopen |
| `POST /api/leads` · `GET /api/leads` | Lead capture (validated) / list |
| `POST /api/handoffs` · `GET /api/handoffs` | Human handoff request / queue |
| `GET /api/faqs` (`?all=1` incl. inactive) · `POST /api/faqs` · `PUT /api/faqs/:id` · `PATCH /api/faqs/:id/toggle` · `DELETE /api/faqs/:id` | FAQ manager |
| `GET /api/analytics` | Questions, leads, handoffs, top topics, unanswered |

## Honest demo limits

- Without `GEMINI_API_KEY` there is **no live AI** — keyword FAQ matching only, clearly labelled.
- Without `MONGODB_URI` data is in-memory and resets on restart/cold start. The Mongo store follows the same interface but was **not live-tested** against a real cluster in this build.
- Admin has **no authentication** in this demo — add auth before using real business data.
- Sample prices/policies are invented; Gemini answers are grounded in the knowledge base but should still be reviewed before real-world use.

## Screenshots

Placeholder — add captures to [`docs/screenshots/`](docs/screenshots/) (see the README there for the shot list): chat page, floating widget, knowledge base, admin analytics, FAQ manager, mobile view.

## Docs

- [Architecture](docs/ARCHITECTURE.md) · [Deployment](docs/DEPLOYMENT.md) · [Changelog](CHANGELOG.md)
