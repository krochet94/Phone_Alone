const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

// Abuse and cost guards for a public demo API.
//
// 1. CDN caching: Firebase Hosting caches responses that send `s-maxage`, so a
//    flood of identical catalog requests is served from the CDN and never runs
//    the function or reads Firestore.
// 2. Per-IP rate limits for whatever gets past the CDN. The store is in memory,
//    per instance; with maxInstances: 3 that is a soft but cheap cap.

// Browsers revalidate (max-age=0) so a new review shows on reload; the CDN keeps
// the response for `seconds`.
const publicCache = (seconds) => (req, res, next) => {
  res.set("Cache-Control", `public, max-age=0, s-maxage=${seconds}`);
  next();
};

// Behind Firebase Hosting every request reaches the function from a CDN node,
// so the visitor's address comes from the header Hosting sets, not the socket.
function clientKey(req) {
  const ip = req.get("fastly-client-ip") || req.ip || "unknown";
  return ipKeyGenerator(ip);
}

function limiter(limit, windowMinutes) {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: clientKey,
    handler: (req, res) => {
      res.status(429).json({ success: false, message: "Too many requests. Try again in a few minutes." });
    },
  });
}

// `limits` is injectable so tests can use tiny windows.
function createLimiters({ api = 300, sensitive = 20 } = {}) {
  return {
    // Every API route: about one request a second, sustained, per visitor.
    api: limiter(api, 5),
    // Sign-up, checkout and reviews: each one writes to Firestore (and Auth).
    sensitive: limiter(sensitive, 15),
  };
}

module.exports = { publicCache, createLimiters, clientKey };
