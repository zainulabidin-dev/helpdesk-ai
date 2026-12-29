import { Router } from "express";
import { wrap } from "../middleware/errors.js";

export function faqRoutes(service) {
  const r = Router();
  r.get("/faqs", wrap(async (req, res) => res.json({ faqs: await service.listFaqs({ includeInactive: req.query.all === "1" }) })));
  r.post("/faqs", wrap(async (req, res) => res.status(201).json({ faq: await service.createFaq(req.body) })));
  r.put("/faqs/:id", wrap(async (req, res) => res.json({ faq: await service.updateFaq(req.params.id, req.body) })));
  r.patch("/faqs/:id/toggle", wrap(async (req, res) => res.json({ faq: await service.toggleFaq(req.params.id) })));
  r.delete("/faqs/:id", wrap(async (req, res) => res.json(await service.deleteFaq(req.params.id))));
  return r;
}
