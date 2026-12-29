import { Router } from "express";
import { wrap } from "../middleware/errors.js";
import { rateLimit } from "../middleware/rateLimit.js";

export function chatRoutes(service) {
  const r = Router();
  r.post("/chat", rateLimit({ max: 60 }), wrap(async (req, res) => res.json(await service.chat(req.body))));
  r.get("/conversations", wrap(async (req, res) => res.json({ conversations: await service.listConversations() })));
  r.get("/conversations/:id", wrap(async (req, res) => res.json({ conversation: await service.getConversation(req.params.id) })));
  r.post("/handoffs", rateLimit({ max: 20 }), wrap(async (req, res) => res.status(201).json({ handoff: await service.createHandoff(req.body) })));
  r.get("/handoffs", wrap(async (req, res) => res.json({ handoffs: await service.listHandoffs() })));
  return r;
}
