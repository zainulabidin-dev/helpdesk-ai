import { Router } from "express";
import {
  clearSessionCookie,
  requireAdmin,
  requireAuth,
  setSessionCookie,
} from "../middleware/auth.js";
import { wrap } from "../middleware/errors.js";
import { authRateLimit } from "../middleware/rateLimit.js";

export function authRoutes(authService, config) {
  const r = Router();

  // No public registration. Accounts are seeded demo accounts or created
  // by a signed-in admin via POST /api/auth/users.
  r.post("/register", authRateLimit(), (req, res) => {
    res.status(403).json({
      error: "Public registration is disabled. Ask an admin to create your account.",
    });
  });

  r.post("/login", authRateLimit(), wrap(async (req, res) => {
    const user = await authService.login(req.body);
    setSessionCookie(res, user, config);
    res.json({ user });
  }));

  r.post("/logout", (req, res) => {
    clearSessionCookie(res, config);
    res.json({ ok: true });
  });

  r.get("/me", requireAuth(authService, config), (req, res) => {
    res.json({ user: req.user });
  });

  // Admin-only account management. Creating a user does not switch the
  // admin's own session.
  r.get("/users", requireAdmin(authService, config), (req, res) => {
    res.json({ users: authService.listUsers() });
  });
  r.post("/users", requireAdmin(authService, config), wrap(async (req, res) => {
    const user = await authService.createUser(req.body, req.user);
    res.status(201).json({ user });
  }));

  return r;
}
