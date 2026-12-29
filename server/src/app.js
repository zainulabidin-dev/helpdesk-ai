import cors from "cors";
import express from "express";
import { errorHandler, notFoundHandler } from "./middleware/errors.js";
import { securityHeaders } from "./middleware/security.js";
import { analyticsRoutes } from "./routes/analytics.js";
import { chatRoutes } from "./routes/chat.js";
import { faqRoutes } from "./routes/faqs.js";
import { leadRoutes } from "./routes/leads.js";

export function createApp(service, config) {
  const app = express();
  app.disable("x-powered-by");
  app.use(securityHeaders);
  app.use(cors({ origin: config?.clientOrigin || true }));
  app.use(express.json({ limit: "100kb" }));
  app.use("/api", analyticsRoutes(service));
  app.use("/api", chatRoutes(service));
  app.use("/api", faqRoutes(service));
  app.use("/api", leadRoutes(service));
  app.use("/api", notFoundHandler);
  app.use(errorHandler);
  return app;
}
