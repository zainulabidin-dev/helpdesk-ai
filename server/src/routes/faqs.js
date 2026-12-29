import { Router } from "express";
import { optionalAuth, requireAdmin, requireRole } from "../middleware/auth.js";
import { wrap } from "../middleware/errors.js";

export function faqRoutes(service, authService, config) {
  const r = Router();
  // Public read of active FAQs. ?all=1 (including inactive) is staff-only,
  // so deactivated entries never leak to anonymous visitors.
  r.get("/faqs", optionalAuth(authService, config), (req, res, next) => {
    if (req.query.all === "1" && !req.user) {
      return res.status(401).json({ error: "Sign in required." });
    }
    if (req.query.all === "1") return requireRole("admin", "agent")(req, res, next);
    return next();
  }, wrap(async (req, res) => res.json({
    faqs: await service.listFaqs({ includeInactive: req.query.all === "1" }),
  })));
  // Admin only: knowledge-base mutations.
  r.post("/faqs", requireAdmin(authService, config),
    wrap(async (req, res) => res.status(201).json({ faq: await service.createFaq(req.body) })));
  r.put("/faqs/:id", requireAdmin(authService, config),
    wrap(async (req, res) => res.json({ faq: await service.updateFaq(req.params.id, req.body) })));
  r.patch("/faqs/:id/toggle", requireAdmin(authService, config),
    wrap(async (req, res) => res.json({ faq: await service.toggleFaq(req.params.id) })));
  r.delete("/faqs/:id", requireAdmin(authService, config),
    wrap(async (req, res) => res.json(await service.deleteFaq(req.params.id))));
  return r;
}
