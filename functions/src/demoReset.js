const { FieldValue } = require("firebase-admin/firestore");
const { demoConfig, demoAdminConfig, isDemoReview } = require("./lib/demo");
const { reviewTotals } = require("./lib/reviews");
const sample = require("./lib/sampleData");

// Puts the public portfolio demo account back to a known state. Runs every
// hour (index.js) and is safe to run any number of times.
//
// Password changes and account deletion happen in the browser through Firebase
// Auth, out of the API's reach, so a visitor with the public password could
// lock everyone else out. This job undoes that within the hour:
//   1. credentials: recreate the account if deleted; restore email, name and
//      password; free the demo email if another account took it.
//   2. profile document: name, email, role "user", sample avatar, address and wishlist.
//   3. reviews: delete every review the demo wrote and put back its sample
//      reviews (all hidden from the public anyway).
//   4. orders older than 24 hours: delete them and give back their stock.
//      Sample orders (`sample: true`) are skipped there: they never took stock.
//   5. sample orders: rewrite the fixed set (ids sample-demo-*) with dates
//      relative to now, so the account always shows a lived-in history.
//
// The password is only rewritten when it may have changed (the account's
// tokensValidAfterTime moved, or the secret changed), because rewriting it signs
// out every visitor currently using the demo. Once a day (`forcePassword`, see
// index.js) it is rewritten anyway, in case a change landed in the same second
// as a run. Logs counts only.

const DAY_MS = 24 * 60 * 60 * 1000;
const STATE_COLLECTION = "system";

const fingerprint = (password) =>
  require("node:crypto").createHash("sha256").update(`demo:${password}`).digest("hex");

const isNotFound = (error) => (error.code || (error.errorInfo && error.errorInfo.code)) === "auth/user-not-found";

async function getUserOrNull(auth, uid) {
  try {
    return await auth.getUser(uid);
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

async function getUserByEmailOrNull(auth, email) {
  try {
    return await auth.getUserByEmail(email);
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

// Another account holding the demo email (possible only after the demo account
// changed its own email away). Never touches an admin.
async function freeDemoEmail({ auth, db }, uid, email) {
  const holder = await getUserByEmailOrNull(auth, email);
  if (!holder || holder.uid === uid) return 0;
  const profile = await db.collection("users").doc(holder.uid).get();
  if (profile.exists && profile.data().role === "admin") {
    throw new Error("demoReset: the demo email belongs to an admin account; fix it by hand");
  }
  await auth.deleteUser(holder.uid);
  await profile.ref.delete();
  return 1;
}

async function restoreCredentials({ auth, db }, config, password, forcePassword, stateId = "demoReset") {
  const { uid, email, name } = config;
  const stateRef = db.collection(STATE_COLLECTION).doc(stateId);
  const state = (await stateRef.get()).data() || {};
  const result = { accountRecreated: 0, emailFreed: 0, credentialsRestored: 0 };

  let user = await getUserOrNull(auth, uid);
  if (!user || (user.email || "").toLowerCase() !== email) {
    result.emailFreed = await freeDemoEmail({ auth, db }, uid, email);
  }

  if (!user) {
    user = await auth.createUser({ uid, email, password, displayName: name });
    result.accountRecreated = 1;
  } else {
    const update = {};
    if ((user.email || "").toLowerCase() !== email) update.email = email;
    if (user.displayName !== name) update.displayName = name;
    if (user.disabled) update.disabled = false;
    const passwordMayHaveChanged =
      forcePassword ||
      state.tokensValidAfterTime !== user.tokensValidAfterTime || state.secret !== fingerprint(password);
    if (passwordMayHaveChanged) update.password = password;
    if (Object.keys(update).length) {
      user = await auth.updateUser(uid, update);
      result.credentialsRestored = 1;
    }
  }

  // Read back: setting a password moves tokensValidAfterTime.
  user = await auth.getUser(uid);
  await stateRef.set({ tokensValidAfterTime: user.tokensValidAfterTime || null, secret: fingerprint(password) });
  return result;
}

async function restoreProfile({ db }, { uid, email, name }, extra = { role: "user", avatar: sample.AVATARS.demo, shippingInfo: sample.DEMO_SHIPPING, wishlist: sample.DEMO_WISHLIST }) {
  const ref = db.collection("users").doc(uid);
  const snap = await ref.get();
  await ref.set(
    {
      name,
      email,
      ...extra,
      ...(snap.exists && snap.data().createdAt ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true }
  );
}

// Same reviews apart from their dates (sample dates move with "now").
const undated = (list) => JSON.stringify(list.map((r) => ({ ...r, createdAt: undefined })));
const sameReviews = (a, b) => undated(a) === undated(b);

// Removes what visitors wrote as the demo and puts back the sample reviews.
// Counts only the visitor-written reviews it removed. Products whose demo
// reviews already match the sample set are not written.
async function restoreDemoReviews({ db }, { uid, name }) {
  const wanted = new Map(sample.demoReviews(uid, name).map(({ productId, review }) => [productId, review]));
  const all = await db.collection("products").get();
  const mine = (r) => r.user === uid || isDemoReview(r);
  let deleted = 0;
  for (const doc of all.docs) {
    const target = wanted.get(doc.id);
    if (!target && !(doc.data().reviews || []).some(mine)) continue;
    deleted += await db.runTransaction(async (tx) => {
      const snap = await tx.get(doc.ref);
      if (!snap.exists) return 0;
      const reviews = snap.data().reviews || [];
      const current = reviews.filter(mine);
      const next = target ? [target] : [];
      if (sameReviews(current, next)) return 0;
      const kept = [...reviews.filter((r) => !mine(r)), ...next];
      tx.update(doc.ref, { reviews: kept, ...reviewTotals(kept) });
      return current.filter((r) => !r.sample).length;
    });
  }
  return deleted;
}

// Orders are only written after Stripe confirms payment, and that is when stock
// goes down, so there are no unpaid reservations. Deleting an old demo order
// gives its stock back unless it was delivered. The order is re-read inside the
// transaction, so a second run cannot return the stock twice.
async function deleteOldOrders({ db }, uid, now) {
  const cutoff = now - DAY_MS;
  const snap = await db.collection("orders").where("user", "==", uid).get();
  const old = snap.docs.filter((doc) => {
    const created = doc.data().createdAt;
    if (doc.data().sample) return false; // rewritten below; never took stock
    return created && typeof created.toMillis === "function" && created.toMillis() < cutoff;
  });

  const result = { ordersDeleted: 0, stockReleased: 0 };
  for (const doc of old) {
    const released = await db.runTransaction(async (tx) => {
      const order = await tx.get(doc.ref);
      if (!order.exists) return -1;
      const data = order.data();
      const items = data.orderStatus === "Delivered" ? [] : data.orderItems || [];
      const products = await Promise.all(items.map((item) => tx.get(db.collection("products").doc(String(item.product)))));
      let units = 0;
      products.forEach((product, i) => {
        if (!product.exists) return;
        const quantity = Number(items[i].quantity) || 0;
        tx.update(product.ref, { stock: FieldValue.increment(quantity) });
        units += quantity;
      });
      tx.delete(doc.ref);
      return units;
    });
    if (released >= 0) {
      result.ordersDeleted += 1;
      result.stockReleased += released;
    }
  }
  return result;
}

async function restoreSampleOrders({ db }, { uid, email, name }, now) {
  const orders = sample.demoOrders({ uid, email, name }, now);
  const batch = db.batch();
  orders.forEach(({ id, data }) => batch.set(db.collection("orders").doc(id), data));
  await batch.commit();
  return orders.length;
}

async function runDemoReset({ auth, db, password, now = Date.now(), forcePassword = false, log = () => {} }) {
  const config = demoConfig();
  if (!config.uid || !password) {
    log({ skipped: "not configured" });
    return { skipped: true };
  }

  const credentials = await restoreCredentials({ auth, db }, config, password, forcePassword);
  await restoreProfile({ db }, config);
  const reviewsDeleted = await restoreDemoReviews({ db }, config);
  const orders = await deleteOldOrders({ db }, config.uid, now);
  const sampleOrders = await restoreSampleOrders({ db }, config, now);

  const admin = await resetDemoAdmin({ auth, db }, password, forcePassword);
  const summary = { ...credentials, reviewsDeleted, ...orders, sampleOrders, ...admin };
  log(summary);
  return summary;
}

// The read-only demo admin: same password, own state doc. It cannot write
// through the API, so only its credentials and profile need restoring.
async function resetDemoAdmin({ auth, db }, password, forcePassword) {
  const config = demoAdminConfig();
  if (!config.uid) return {};
  const c = await restoreCredentials({ auth, db }, config, password, forcePassword, "demoAdminReset");
  await restoreProfile({ db }, config, { role: "admin", avatar: sample.AVATARS.admin });
  return { adminRecreated: c.accountRecreated, adminRestored: c.credentialsRestored };
}

module.exports = { runDemoReset, DAY_MS };
