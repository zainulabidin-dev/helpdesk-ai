import jwt from "jsonwebtoken";
import { publicUser } from "../services/authService.js";

// Session = a signed JWT in an httpOnly cookie (SlotDesk pattern).
// httpOnly keeps the token away from page scripts; SameSite=Lax blocks
// cross-site POSTs from carrying it; Secure is set in production so it
// only travels over HTTPS.
export const SESSION_COOKIE = "helpdesk_session";
export const SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000; // 12 hours

function cookieOptions(config) {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: Boolean(config?.isProduction),
    path: "/",
    maxAge: SESSION_MAX_AGE_MS,
  };
}

export function setSessionCookie(res, user, config) {
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    config.jwtSecret,
    { expiresIn: Math.floor(SESSION_MAX_AGE_MS / 1000) }
  );
  res.cookie(SESSION_COOKIE, token, cookieOptions(config));
}

export function clearSessionCookie(res, config) {
  const { maxAge, ...options } = cookieOptions(config);
  res.clearCookie(SESSION_COOKIE, options);
}

function readCookie(req, name) {
  const header = req.headers?.cookie;
  if (!header) return null;
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) {
      try {
        return decodeURIComponent(part.slice(eq + 1).trim());
      } catch {
        return part.slice(eq + 1).trim();
      }
    }
  }
  return null;
}

// Resolves the session cookie to a live user record. The JWT proves the
// session was issued by us; the user lookup means a deleted/reset account
// (in-memory store) stops working immediately instead of at token expiry.
export function resolveSessionUser(req, authService, config) {
  const token = readCookie(req, SESSION_COOKIE);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = authService.getById(payload.sub);
    return user ? publicUser(user) : null;
  } catch {
    return null;
  }
}

// Attaches req.user when a valid session exists; never rejects. For routes
// that are public but behave differently when signed in.
export function optionalAuth(authService, config) {
  return (req, res, next) => {
    req.user = resolveSessionUser(req, authService, config);
    next();
  };
}

export function requireAuth(authService, config) {
  return (req, res, next) => {
    req.user = resolveSessionUser(req, authService, config);
    if (!req.user) {
      return res.status(401).json({ error: "Sign in required." });
    }
    next();
  };
}

// Role gate; runs after requireAuth. Agents are read-only staff; FAQ and
// lead mutations and account creation are admin-only.
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: "Sign in required." });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: `This action requires the ${roles.join(" or ")} role.` });
    }
    next();
  };
}

// Convenience chains for route definitions (Express flattens arrays).
export const requireStaff = (authService, config) => [
  requireAuth(authService, config),
  requireRole("admin", "agent"),
];
export const requireAdmin = (authService, config) => [
  requireAuth(authService, config),
  requireRole("admin"),
];
