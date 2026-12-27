const express = require("express");
const helmet = require("helmet");
const { errorHandler, notFound } = require("./lib/http");
const { createLimiters, publicCache } = require("./lib/guard");

// `stripe` is injected so tests can use a fake and the server can run without
// payment keys (payment routes then answer 503).
function createApp({ stripe = null, limits } = {}) {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(helmet());
  // Product images arrive as base64 data URLs (Cloud Functions caps requests at 10 MB).
  app.use(express.json({ limit: "10mb" }));

  app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "API is healthy", payments: Boolean(stripe) });
  });

  // Cost guards (see lib/guard.js): CDN caching for the public catalog, then
  // per-IP limits for everything that reaches the function.
  const limiters = createLimiters(limits);
  app.use("/api", limiters.api);
  app.post(["/api/v1/register", "/api/v1/payment/process", "/api/v1/order/new"], limiters.sensitive);
  app.put("/api/v1/review", limiters.sensitive);
  app.get(["/api/v1/products", "/api/v1/products/summary", "/api/v1/product/:id"], publicCache(60));
  app.get("/api/v1/brands", publicCache(3600));

  app.use("/api/v1", require("./routes/products"));
  app.use("/api/v1", require("./routes/users"));
  app.use("/api/v1", require("./routes/wishlist"));
  app.use("/api/v1", require("./routes/orders")({ stripe }));

  app.use((req, res, next) => next(notFound("Route")));
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
