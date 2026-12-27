// The shared portfolio demo account. Its login is public (listed on the
// portfolio), so the API treats it as read-mostly: no profile changes, no
// deletion, no admin rights, and its reviews never reach the public catalog.
// `demoReset` (src/demoReset.js) puts it back every hour.
//
// DEMO_UID comes from functions/.env.<project> (a param, not a secret: a uid
// grants nothing on its own). Unset means "no demo account": every check is off,
// except in the Functions emulator, where the seeded local demo uses "demo-local".

const DEMO_DEFAULTS = { email: "demo@phonealone.test", name: "Demo Customer" };

function demoConfig() {
  return {
    uid: process.env.DEMO_UID || (process.env.FUNCTIONS_EMULATOR === "true" ? "demo-local" : ""),
    email: (process.env.DEMO_EMAIL || DEMO_DEFAULTS.email).toLowerCase(),
    name: process.env.DEMO_NAME || DEMO_DEFAULTS.name,
  };
}

const isDemoUid = (uid) => {
  const { uid: demoUid } = demoConfig();
  return Boolean(demoUid) && uid === demoUid;
};

const isDemoEmail = (email) =>
  Boolean(demoConfig().uid) && String(email || "").toLowerCase() === demoConfig().email;

// A review written by the demo account: flagged when written, and matched by
// uid as a fallback for anything written before the flag existed.
const isDemoReview = (review) => Boolean(review && (review.demo || isDemoUid(review.user)));

const DEMO_LOCKED = "Demo account: profile changes are off";

module.exports = { demoConfig, isDemoUid, isDemoEmail, isDemoReview, DEMO_LOCKED };
