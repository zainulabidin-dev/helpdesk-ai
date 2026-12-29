// Small in-memory rate limiter for chat/lead endpoints (per instance).
export function rateLimit({ windowMs = 60000, max = 60 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
    if (list.length >= max) return res.status(429).json({ error: "Too many requests. Please wait a minute and try again." });
    list.push(now); hits.set(key, list); next();
  };
}
