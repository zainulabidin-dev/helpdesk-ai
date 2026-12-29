import { Router } from "express";
import { business } from "../config/business.js";
import { wrap } from "../middleware/errors.js";

export function analyticsRoutes(service) {
  const r = Router();
  r.get("/health", (req, res) => res.json(service.health()));
  r.get("/business", (req, res) => res.json({ business }));
  r.get("/services", (req, res) => res.json({ services: business.services, fictional: true }));
  r.get("/analytics", wrap(async (req, res) => res.json({ analytics: await service.analytics() })));
  return r;
}
