import { Router } from "express";
import { business } from "../config/business.js";
import { requireStaff } from "../middleware/auth.js";
import { wrap } from "../middleware/errors.js";

export function analyticsRoutes(service, authService, config) {
  const r = Router();
  // Public: health + fictional business info.
  r.get("/health", (req, res) => res.json(service.health()));
  r.get("/business", (req, res) => res.json({ business }));
  r.get("/services", (req, res) => res.json({ services: business.services, fictional: true }));
  // Staff only (admin/agent): analytics expose leads, handoffs and questions.
  r.get("/analytics", requireStaff(authService, config),
    wrap(async (req, res) => res.json({ analytics: await service.analytics() })));
  return r;
}
