import { Router } from "express";
import { requireStaff } from "../middleware/auth.js";
import { wrap } from "../middleware/errors.js";
import { rateLimit } from "../middleware/rateLimit.js";

export function chatRoutes(service, authService, config) {
  const r = Router();
  // Public: asking questions and requesting a human handoff.
  r.post("/chat", rateLimit({ max: 60 }), wrap(async (req, res) => res.json(await service.chat(req.body))));
  r.post("/handoffs", rateLimit({ max: 20 }), wrap(async (req, res) => res.status(201).json({ handoff: await service.createHandoff(req.body) })));
  // Staff only: conversation history and the handoff queue contain visitor data.
  r.get("/conversations", requireStaff(authService, config),
    wrap(async (req, res) => res.json({ conversations: await service.listConversations() })));
  r.get("/conversations/:id", requireStaff(authService, config),
    wrap(async (req, res) => res.json({ conversation: await service.getConversation(req.params.id) })));
  r.get("/handoffs", requireStaff(authService, config),
    wrap(async (req, res) => res.json({ handoffs: await service.listHandoffs() })));
  return r;
}
