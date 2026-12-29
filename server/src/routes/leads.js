import { Router } from "express";
import { wrap } from "../middleware/errors.js";
import { rateLimit } from "../middleware/rateLimit.js";

export function leadRoutes(service) {
  const r = Router();
  r.post("/leads", rateLimit({ max: 20 }), wrap(async (req, res) => res.status(201).json({ lead: await service.createLead(req.body) })));
  r.get("/leads", wrap(async (req, res) => res.json({ leads: await service.listLeads() })));
  return r;
}
