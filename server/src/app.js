import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { securityHeaders } from "./middleware/security.js";
import { analyticsRoutes } from "./routes/analytics.js";
import { authRoutes } from "./routes/auth.js";
import { chatRoutes } from "./routes/chat.js";
import { faqRoutes } from "./routes/faqs.js";
import { leadRoutes } from "./routes/leads.js";
import { AuthService } from "./services/authService.js";

// Public: health, business/services info, active FAQ read, chat, lead
// capture and handoff requests. Staff (admin/agent) reads: analytics,
// leads, conversations, handoffs, inactive FAQs. Admin-only: FAQ
// create/update/toggle/delete, lead update/delete, account creation.
// There is no public registration (see routes/auth.js).
export function createApp(service, config, authService = new AuthService(config)) {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders);
  // credentials: true so the browser sends the httpOnly session cookie on
  // cross-origin dev calls (Vite :5173 -> API :4000); origin stays allow-listed.
  app.use(cors({ origin: config?.clientOrigin || "http://localhost:5173", credentials: true }));
  app.use(express.json({ limit: "100kb" }));
  app.use("/api/auth", authRoutes(authService, config));
  app.use("/api", analyticsRoutes(service, authService, config));
  app.use("/api", chatRoutes(service, authService, config));
  app.use("/api", faqRoutes(service, authService, config));
  app.use("/api", leadRoutes(service, authService, config));
  app.use("/api", notFoundHandler);
  app.use(errorHandler);
  return app;
}
