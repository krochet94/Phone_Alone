const express = require("express");
const helmet = require("helmet");
const { errorHandler, notFound } = require("./lib/http");

// `stripe` is injected so tests can use a fake and the server can run without
// payment keys (payment routes then answer 503).
function createApp({ stripe = null } = {}) {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(helmet());
  // Product images arrive as base64 data URLs (Cloud Functions caps requests at 10 MB).
  app.use(express.json({ limit: "10mb" }));

  app.get("/api/health", (req, res) => {
    res.json({ success: true, message: "API is healthy", payments: Boolean(stripe) });
  });

  app.use("/api/v1", require("./routes/products"));
  app.use("/api/v1", require("./routes/users"));
  app.use("/api/v1", require("./routes/orders")({ stripe }));

  app.use((req, res, next) => next(notFound("Route")));
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
