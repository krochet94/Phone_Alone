const { GoogleAuth } = require("google-auth-library");

// Billing kill switch. A Cloud Billing budget publishes its status to the
// `billing-alerts` Pub/Sub topic several times a day. Once the month's cost
// reaches the cap, this unlinks the billing account from the project: every
// paid service stops (the site goes offline) instead of the bill growing.
// Turn it back on in the console: Billing > Account management > Link a project.
//
// Google's notes: https://cloud.google.com/billing/docs/how-to/disable-billing-with-notifications

const DEFAULT_CAP_USD = 10;

// `notification` is the budget message (JSON): { costAmount, budgetAmount, currencyCode, ... }.
function shouldDisableBilling(notification, capUsd = DEFAULT_CAP_USD) {
  const cost = Number(notification?.costAmount);
  if (!Number.isFinite(cost)) return false;
  return cost >= capUsd;
}

async function disableBilling(projectId, auth = new GoogleAuth({ scopes: ["https://www.googleapis.com/auth/cloud-billing"] })) {
  const client = await auth.getClient();
  const url = `https://cloudbilling.googleapis.com/v1/projects/${projectId}/billingInfo`;
  const { data: info } = await client.request({ url });
  if (!info.billingEnabled) return { changed: false };
  await client.request({ url, method: "PUT", data: { billingAccountName: "" } });
  return { changed: true };
}

async function handleBudgetMessage(notification, { projectId, capUsd, disable = disableBilling, log = console }) {
  if (!shouldDisableBilling(notification, capUsd)) {
    log.info(`Budget check: ${notification?.costAmount} ${notification?.currencyCode || ""} is under the ${capUsd} cap.`);
    return { disabled: false };
  }
  const { changed } = await disable(projectId);
  log.warn(`Budget cap ${capUsd} reached (${notification.costAmount}). Billing ${changed ? "disabled" : "was already off"} for ${projectId}.`);
  return { disabled: changed };
}

module.exports = { shouldDisableBilling, disableBilling, handleBudgetMessage, DEFAULT_CAP_USD };
