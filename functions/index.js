const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { setGlobalOptions } = require("firebase-functions/v2");

const STRIPE_SECRET_KEY = defineSecret("STRIPE_SECRET_KEY");

// Small, capped footprint: this is a demo store on the Blaze plan, and
// maxInstances keeps a traffic spike from turning into a bill.
setGlobalOptions({ region: "asia-southeast1", maxInstances: 3, memory: "256MiB" });

let app;

exports.api = onRequest({ secrets: [STRIPE_SECRET_KEY] }, (req, res) => {
  if (!app) {
    const { createApp } = require("./src/app");
    const key = STRIPE_SECRET_KEY.value();
    const stripe = key ? require("stripe")(key) : null;
    app = createApp({ stripe });
  }
  return app(req, res);
});

// Billing kill switch (src/killSwitch.js). Runs as its own service account, the
// only identity in the project allowed to unlink billing.
const { onMessagePublished } = require("firebase-functions/v2/pubsub");

exports.billingKillSwitch = onMessagePublished(
  {
    topic: "billing-alerts",
    serviceAccount: "billing-kill-switch@",
    maxInstances: 1,
  },
  async (event) => {
    const { handleBudgetMessage, DEFAULT_CAP_USD } = require("./src/killSwitch");
    const capUsd = Number(process.env.BILLING_CAP_USD) || DEFAULT_CAP_USD;
    const projectId = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT;
    await handleBudgetMessage(event.data.message.json, { projectId, capUsd });
  },
);

// Portfolio demo account reset (src/demoReset.js). Hourly, so a visitor who
// changes the public demo password locks others out for under an hour.
// Skips itself until DEMO_UID (functions/.env.<project>) is set.
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { defineString } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");

const DEMO_PASSWORD = defineSecret("DEMO_PASSWORD");
defineString("DEMO_UID", { default: "", description: "uid of the public portfolio demo account" });
defineString("DEMO_ADMIN_UID", { default: "", description: "uid of the read-only demo admin (empty = off)" });

exports.demoReset = onSchedule(
  {
    schedule: "every 60 minutes",
    timeZone: "Asia/Manila",
    secrets: [DEMO_PASSWORD],
    maxInstances: 1,
    retryCount: 0,
  },
  async () => {
    const { runDemoReset } = require("./src/demoReset");
    const { auth, db } = require("./src/firebase");
    // 03:00 Manila: rewrite the password even if nothing looks changed.
    const manilaHour = new Date().toLocaleString("en-US", { timeZone: "Asia/Manila", hour: "numeric", hourCycle: "h23" });
    await runDemoReset({
      auth,
      db,
      password: DEMO_PASSWORD.value(),
      forcePassword: Number(manilaHour) === 3,
      log: (counts) => logger.info("demoReset", counts),
    });
  },
);
