// Small in-memory rate limiter for public endpoints (per instance).
// Enough to stop a naive script flooding chat/leads or guessing passwords,
// without another dependency. Counts are per-process, so on serverless they
// reset with the instance — a real deployment would put this behind the
// platform or a shared store.
export function rateLimit({
  windowMs = 60000,
  max = 60,
  message = "Too many requests. Please wait a minute and try again.",
} = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || "unknown";
    const now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) return res.status(429).json({ error: message });
    list.push(now); hits.set(key, list); next();
  };
}

// Stricter guard for credential endpoints: 10 attempts per 15 minutes per IP.
export function authRateLimit() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: "Too many sign-in attempts. Please wait 15 minutes and try again.",
  });
}
