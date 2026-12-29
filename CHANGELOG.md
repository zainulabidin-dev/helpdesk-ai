# Changelog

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
