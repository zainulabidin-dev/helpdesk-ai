# HelpDesk AI — Architecture

```
client/ (React + Vite)                server/ (Node + Express)
  src/App.jsx        tabs + hero        src/app.js          Express app factory
  src/views/         Chat, Knowledge,   src/routes/         auth, chat, faqs, leads, analytics
                     History, Admin     src/services/       helpdeskService (all logic)
  src/components/    ChatPanel, Widget, src/ai/gemini.js    live Gemini (key-gated)
                     LeadForm, FAQ mgr, src/ai/fallback.js  local FAQ matching
                     Analytics, states  src/store/          memory (default) / mongo
  src/hooks/         useHelpDesk        src/config/         env + fictional business
api/index.js — Vercel serverless entry wrapping the same Express app
```

## Request flow (chat)

1. `POST /api/chat` validates the message, loads active FAQs.
2. If `GEMINI_API_KEY` is configured, `ai/gemini.js` calls
   `generativelanguage.googleapis.com/v1beta/models/<GEMINI_MODEL>:generateContent`
   with a knowledge-base-grounded prompt (key in `x-goog-api-key` header).
   Success → `mode: "gemini"`. Any failure → local fallback, labelled as such.
3. Without a key, `ai/fallback.js` keyword-scores FAQs (keywords ×3, question
   words ×2, category ×1; threshold 3). Below threshold the question is
   honestly **unanswered** and logged for analytics instead of guessing.
4. User + assistant messages are appended to the conversation (created if
   needed); the response carries `mode`, `modeLabel`, `answered`, `topic`,
   `matchedFaqId` and the full conversation.

## Stores

Both stores implement the same async CRUD interface over collections
(`faqs`, `conversations`, `leads`, `handoffs`), so the service layer is
store-agnostic:

- **MemoryStore** (default): seeded demo data, resets on restart/cold start.
- **MongoStore** (`MONGODB_URI`): Mongoose, schemaless documents keyed by the
  app's string ids. Not live-tested in this build — verify on your cluster.

## Honesty rules enforced in code

- Mode derives only from key presence (`config/env.js`) and is reported in
  `/api/health`, chat responses, analytics and the UI banner.
- Fallback answers are never labelled as AI; unanswered questions say so and
  offer lead capture / human handoff.
- The demo business is fictional and labelled in `config/business.js`, the
  API payloads, the UI header/footer and the README.
- The Gemini prompt forbids inventing prices/policies/medical advice and
  instructs "say you don't know" outside the knowledge base.

## Security notes

Security headers, JSON body limit, per-IP rate limits on chat/lead/handoff
and login (10/15 min), server-side validation with field errors, no secrets
in client code or logs. Admin auth (SlotDesk pattern): bcryptjs hashes,
httpOnly SameSite=Lax JWT session cookie (Secure in production), admin/agent
roles, no public registration. Public: health, business/services, active
FAQ read, chat, lead capture, handoff requests. Staff reads: analytics,
leads, conversations, handoffs, inactive FAQs. Admin-only: FAQ/lead
mutations and account creation. Users are in-memory only; demo accounts are
labelled and can be overridden/disabled via env — set `JWT_SECRET` and
persist users before production use with real data.
