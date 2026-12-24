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
