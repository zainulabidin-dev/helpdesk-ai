import { Router } from "express";
import { requireAdmin, requireStaff } from "../middleware/auth.js";
import { wrap } from "../middleware/errors.js";
import { rateLimit } from "../middleware/rateLimit.js";

export function leadRoutes(service, authService, config) {
  const r = Router();
  // Public: lead capture.
  r.post("/leads", rateLimit({ max: 20 }),
    wrap(async (req, res) => res.status(201).json({ lead: await service.createLead(req.body) })));
  // Staff read; admin-only update/delete (leads contain visitor PII).
  r.get("/leads", requireStaff(authService, config),
    wrap(async (req, res) => res.json({ leads: await service.listLeads() })));
  r.get("/leads/:id", requireStaff(authService, config),
    wrap(async (req, res) => res.json({ lead: await service.getLead(req.params.id) })));
  const update = wrap(async (req, res) => res.json({ lead: await service.updateLead(req.params.id, req.body) }));
  r.put("/leads/:id", requireAdmin(authService, config), update);
  r.patch("/leads/:id", requireAdmin(authService, config), update);
  r.delete("/leads/:id", requireAdmin(authService, config),
    wrap(async (req, res) => res.json(await service.deleteLead(req.params.id))));
  return r;
}
