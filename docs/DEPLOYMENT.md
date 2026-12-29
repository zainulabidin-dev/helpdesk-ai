# HelpDesk AI — Deployment

> Status: deployed at https://helpdesk-ai-iota.vercel.app in demo fallback mode
> (verified 29 Dec 2026, `GET /api/health` → `mode: "demo-fallback"`).
> Adding `GEMINI_API_KEY` in Vercel + redeploy switches it to live Gemini mode.

## Vercel (recommended, matches SlotDesk pattern)

`vercel.json` builds the client (`client/dist`), installs root + client
dependencies, and rewrites `/api/*` to the serverless function in
`api/index.js` (the same Express app as local dev), everything else to the SPA.

1. Import the repository into Vercel (framework preset: Other).
2. Add environment variables (Settings → Environment Variables):
   - `GEMINI_API_KEY` — enables live Gemini answers. **Without it the deployed
     site runs in clearly labelled demo fallback mode.**
   - `GEMINI_MODEL` — optional, default `gemini-2.0-flash`.
   - `GEMINI_TIMEOUT_MS` — optional per-attempt timeout (default 15000).
   - `MONGODB_URI` — optional persistence (e.g. MongoDB Atlas). Without it,
     data is in-memory and may reset between invocations.
   - `JWT_SECRET` — long random value signing the admin session cookie.
     Without it an ephemeral per-process secret is used (production warning
     logged) and admin logins die on cold start.
   - `SEED_DEMO_ACCOUNTS` / `DEMO_ADMIN_*` / `DEMO_AGENT_*` — labelled demo
     logins (admin@helpdesk.demo / demo-admin-123, agent read-only);
     override or disable before real use.
3. Deploy, then verify:
   - `GET /api/health` shows the expected `mode` (`gemini` or `demo-fallback`).
   - Ask a knowledge-base question and an unrelated question; check the mode
     label on each answer and the unanswered log in Admin → Analytics.
   - Submit a lead and a handoff; confirm they appear in Admin after signing
     in (demo admin above). Anonymous `GET /api/analytics` must return 401.

## Getting a Gemini API key

Create a key in Google AI Studio, then paste it only into Vercel's
environment variables (or `server/.env` locally). Never commit it, never put
it in client code (`VITE_*` variables are shipped to browsers).

## Local production check

```bash
npm run install:all
npm test
npm run build
npm start            # API on :4000 (serve client/dist separately or via Vercel)
```

## Before real-world use

- Replace the fictional business/FAQs with real, approved content.
- Admin auth exists (bcrypt + httpOnly JWT cookie + roles); before real
  data set `JWT_SECRET`, disable/override demo accounts, and persist users
  in the database (currently in-memory only).
- Use `MONGODB_URI` (or another database) and test it live.
- Review Gemini answers for accuracy; keep the fallback labelling.
- Add privacy notice/consent for lead capture in your jurisdiction.
