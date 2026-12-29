import dotenv from "dotenv";

dotenv.config();

export const FALLBACK_LABEL =
  "Demo fallback mode — add GEMINI_API_KEY for live Gemini answers";
export const GEMINI_LABEL = "Live Gemini mode — answers grounded in the knowledge base";

export function loadConfig(env = process.env) {
  const geminiApiKey = (env.GEMINI_API_KEY || "").trim();
  return {
    port: Number(env.PORT || 4000),
    geminiApiKey,
    geminiModel: (env.GEMINI_MODEL || "gemini-2.0-flash").trim(),
    // Per-attempt Gemini timeout, clamped so a bad value cannot hang chat.
    geminiTimeoutMs: Math.min(60000, Math.max(1000, Number(env.GEMINI_TIMEOUT_MS) || 15000)),
    mongoUri: (env.MONGODB_URI || "").trim(),
    clientOrigin: env.CLIENT_ORIGIN || "http://localhost:5173",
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
