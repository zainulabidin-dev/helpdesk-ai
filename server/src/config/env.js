import { randomBytes } from "node:crypto";
import dotenv from "dotenv";

dotenv.config();

export const FALLBACK_LABEL =
  "Demo fallback mode — add GEMINI_API_KEY for live Gemini answers";
export const GEMINI_LABEL = "Live Gemini mode — answers grounded in the knowledge base";

const envFlag = (value, fallback) => {
  if (value === undefined || value === "") return fallback;
  return !["0", "false", "no", "off"].includes(String(value).trim().toLowerCase());
};

// Warn once per process, not on every loadConfig() call (tests build many).
let jwtSecretWarned = false;

export function loadConfig(env = process.env) {
  const geminiApiKey = (env.GEMINI_API_KEY || "").trim();
  const isProduction = env.NODE_ENV === "production" || Boolean(env.VERCEL);

  // JWT signing secret for the httpOnly admin session cookie. Set JWT_SECRET
  // in every real deployment. Without it we fall back to a random
  // per-process secret so the demo still runs, but sessions then die on
  // restart (and between serverless cold starts) — the warning below makes
  // that impossible to miss in the logs, especially in production.
  let jwtSecret = (env.JWT_SECRET || "").trim();
  if (!jwtSecret) {
    jwtSecret = randomBytes(32).toString("hex");
    if (!jwtSecretWarned) {
      jwtSecretWarned = true;
      console.warn(
        isProduction
          ? "HelpDesk AI PRODUCTION WARNING: JWT_SECRET is not set — using an ephemeral " +
              "per-process secret. Admin logins will not survive a restart or serverless " +
              "cold start. Set a long random JWT_SECRET in production."
          : "HelpDesk AI: JWT_SECRET is not set — using an ephemeral per-process dev " +
              "secret. Logins will not survive a restart. Set JWT_SECRET in production."
      );
    }
  }

  return {
    port: Number(env.PORT || 4000),
    geminiApiKey,
    geminiModel: (env.GEMINI_MODEL || "gemini-2.0-flash").trim(),
    // Per-attempt Gemini timeout, clamped so a bad value cannot hang chat.
    geminiTimeoutMs: Math.min(60000, Math.max(1000, Number(env.GEMINI_TIMEOUT_MS) || 15000)),
    mongoUri: (env.MONGODB_URI || "").trim(),
    clientOrigin: env.CLIENT_ORIGIN || "http://localhost:5173",
    isProduction,
    jwtSecret,
    // Labelled demo accounts, seeded in-memory only (see
    // services/authService.js). Override the credentials — or turn seeding
    // off entirely with SEED_DEMO_ACCOUNTS=false — via env before any real
    // deployment; the defaults are public demo credentials.
    seedDemoAccounts: envFlag(env.SEED_DEMO_ACCOUNTS, true),
    demoAdminEmail: (env.DEMO_ADMIN_EMAIL || "admin@helpdesk.demo").trim(),
    demoAdminPassword: env.DEMO_ADMIN_PASSWORD || "demo-admin-123",
    demoAgentEmail: (env.DEMO_AGENT_EMAIL || "agent@helpdesk.demo").trim(),
    demoAgentPassword: env.DEMO_AGENT_PASSWORD || "demo-agent-123",
    // The mode is derived only from whether a key is configured. It is
    // reported in /api/health and every chat response so the UI can label
    // fallback answers honestly and never claim live AI when there is none.
    get mode() {
      return geminiApiKey ? "gemini" : "demo-fallback";
    },
    get modeLabel() {
      return geminiApiKey ? GEMINI_LABEL : FALLBACK_LABEL;
    },
  };
}

export const config = loadConfig();
