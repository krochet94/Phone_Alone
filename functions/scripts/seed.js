/* Seeds the catalog, sample reviews and orders, and the admin and shopper profiles.
 *
 * Emulators (default):  npm run seed            (from the repo root, emulators running)
 *   Also creates the local demo accounts (demo@phonealone.test, and the read-only
 *   admin demo-admin@phonealone.test; password demo12345) and
 *   fills them the way the hourly demoReset does in production.
 *
 * Real project:  SEED_ALLOW_PROD=1 GCLOUD_PROJECT=<id> GOOGLE_CLOUD_QUOTA_PROJECT=<id>
 *                SEED_ADMIN_EMAIL=... SEED_USER_EMAIL=... npm --prefix functions run seed
 *   Updates the catalog in place and refreshes the two profiles (avatar, address).
 *   Accounts that do not exist are only created when their password is given
 *   (SEED_ADMIN_PASSWORD / SEED_USER_PASSWORD); this script never makes one up.
 *   Add SEED_PRODUCTS_ONLY=1 to touch only the catalog.
 *
 * Products are written under their catalog id (products.json `id`), so a re-run
 * updates them instead of replacing them: order links and carts keep working.
 * Seeded products that left the catalog, and the old random-id copies of the
 * 2022 catalog, are deleted. Products added in the admin are never touched.
 * Real customer reviews on a product are kept; sample reviews are rewritten.
 */
const usingEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
if (!usingEmulators && process.env.SEED_ALLOW_PROD !== "1") {
  console.error("Refusing to seed: start the emulators first, or set SEED_ALLOW_PROD=1.");
  process.exit(1);
}
const productsOnly = process.env.SEED_PRODUCTS_ONLY === "1";

const { FieldValue, Timestamp } = require("firebase-admin/firestore");
const { auth, db } = require("../src/firebase");
const catalog = require("../src/data/products.json");
const { reviewTotals } = require("../src/lib/reviews");
const sample = require("../src/lib/sampleData");

const ACCOUNTS = [
  {
    email: process.env.SEED_ADMIN_EMAIL || "admin@phonealone.test",
    password: process.env.SEED_ADMIN_PASSWORD || (usingEmulators ? "admin12345" : ""),
    name: "Store Admin",
    role: "admin",
    avatar: sample.AVATARS.admin,
  },
  {
    email: process.env.SEED_USER_EMAIL || "shopper@phonealone.test",
    password: process.env.SEED_USER_PASSWORD || (usingEmulators ? "shopper12345" : ""),
    name: "Demo Shopper",
    role: "user",
    avatar: sample.AVATARS.customer,
    shippingInfo: sample.CUSTOMER_SHIPPING,
  },
];

// Names of the 2022 catalog, stored under random ids before products had a
// catalog id. Matching documents without the `seeded` flag are replaced.
const LEGACY_NAMES = new Set([
  "Huawei P30 Pro", "Infinix Hot 11s", "Apple iPhone 13 Pro", "Samsung Galaxy S21 Ultra 5G",
  "Xiaomi 11T Pro", "Vivo X70", "OPPO Reno 10x", "Realme GT Master Edition",
  "Realme 9 5G Speed", "Apple iPhone SE", "Poco X4 GT",
]);

async function getUserByEmailOrNull(email) {
  try {
    return await auth.getUserByEmail(email);
  } catch {
    return null;
  }
}

async function upsertAccount({ email, password, name, role, avatar, shippingInfo }) {
  let record = await getUserByEmailOrNull(email);
  if (!record) {
    if (!password) {
      console.log(`Skipped ${email}: no account and no password given.`);
      return null;
    }
    record = await auth.createUser({ email, password, displayName: name });
  }
  const ref = db.collection("users").doc(record.uid);
  const existing = await ref.get();
  await ref.set(
    {
      ...(existing.exists ? {} : { name, email, createdAt: FieldValue.serverTimestamp() }),
      role,
      avatar,
      ...(shippingInfo ? { shippingInfo } : {}),
    },
    { merge: true }
  );
  return record.uid;
}

async function seedProducts(now) {
  const ids = new Set(catalog.map((product) => product.id));
  const existing = await db.collection("products").get();
  const stale = existing.docs.filter((doc) => {
    const data = doc.data();
    if (ids.has(doc.id)) return false;
    return data.seeded === true || LEGACY_NAMES.has(data.name);
  });
  const current = new Map(existing.docs.map((doc) => [doc.id, doc.data()]));

  const batch = db.batch();
  stale.forEach((doc) => batch.delete(doc.ref));
  catalog.forEach((product, index) => {
    const kept = ((current.get(product.id) || {}).reviews || []).filter((r) => !r.sample);
    const reviews = [...sample.publicReviews(product.id), ...kept];
    batch.set(db.collection("products").doc(product.id), {
      name: product.name,
      brand: product.brand,
      price: product.price,
      specs: product.specs,
      description: product.description,
      images: product.images,
      room: product.room || null,
      seller: product.seller,
      stock: product.stock,
      reviews,
      ...reviewTotals(reviews),
      seeded: true,
      // Spread timestamps so "newest first" keeps the catalog order.
      createdAt: Timestamp.fromMillis(now - index * 1000),
    });
  });
  await batch.commit();
  return stale.length;
}

async function seedHistory(now) {
  const batch = db.batch();
  const orders = sample.historyOrders(now);
  orders.forEach(({ id, data }) => batch.set(db.collection("orders").doc(id), data));
  await batch.commit();
  return orders.length;
}

// Emulators only: the demo account with its public password, filled by the
// same code the hourly job runs in production.
async function seedLocalDemo() {
  const { runDemoReset } = require("../src/demoReset");
  process.env.DEMO_UID = process.env.DEMO_UID || "demo-local";
  process.env.DEMO_ADMIN_UID = process.env.DEMO_ADMIN_UID || "demo-admin-local";
  return runDemoReset({ auth, db, password: "demo12345" });
}

async function main() {
  const now = Date.now();
  const removed = await seedProducts(now);
  console.log(`Seeded ${catalog.length} products (removed ${removed} old ones).`);
  if (productsOnly) return;

  const accounts = (await Promise.all(ACCOUNTS.map(upsertAccount))).filter(Boolean);
  console.log(`Refreshed ${accounts.length} accounts.`);
  console.log(`Seeded ${await seedHistory(now)} sample orders.`);
  if (usingEmulators) {
    await seedLocalDemo();
    console.log("Demo accounts ready (emulators only): demo@phonealone.test and demo-admin@phonealone.test, password demo12345.");
  }
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  }
);
