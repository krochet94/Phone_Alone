/* Seeds the catalog plus a demo admin and shopper.
 *
 * Emulators (default):  npm run seed            (from the repo root, emulators running)
 * Real project:         SEED_ALLOW_PROD=1 SEED_ADMIN_PASSWORD=... SEED_USER_PASSWORD=...
 *                       GCLOUD_PROJECT=<id> npm --prefix functions run seed
 * Real project, catalog only (no demo accounts or reviews; make an admin with
 * scripts/make-admin.js):  add SEED_PRODUCTS_ONLY=1 and leave out the passwords.
 */
const usingEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
if (!usingEmulators && process.env.SEED_ALLOW_PROD !== "1") {
  console.error("Refusing to seed: start the emulators first, or set SEED_ALLOW_PROD=1.");
  process.exit(1);
}
const productsOnly = process.env.SEED_PRODUCTS_ONLY === "1";
if (!usingEmulators && !productsOnly && (!process.env.SEED_ADMIN_PASSWORD || !process.env.SEED_USER_PASSWORD)) {
  console.error("Set SEED_ADMIN_PASSWORD and SEED_USER_PASSWORD when seeding a real project.");
  process.exit(1);
}

const { FieldValue, Timestamp } = require("firebase-admin/firestore");
const { auth, db } = require("../src/firebase");
const catalog = require("../src/data/products.json");

// Emulator-only demo accounts (documented in README.md).
const ACCOUNTS = [
  {
    email: process.env.SEED_ADMIN_EMAIL || "admin@phonealone.test",
    password: process.env.SEED_ADMIN_PASSWORD || "admin12345",
    name: "Store Admin",
    role: "admin",
  },
  {
    email: process.env.SEED_USER_EMAIL || "shopper@phonealone.test",
    password: process.env.SEED_USER_PASSWORD || "shopper12345",
    name: "Demo Shopper",
    role: "user",
  },
];

const DEMO_REVIEWS = {
  "Apple iPhone 13 Pro": [5, "Great cameras and the display is smooth."],
  "Xiaomi 11T Pro": [4, "Charges very fast. Software has some ads."],
  "Realme 9 5G Speed": [4, "Solid phone for the price."],
};

async function upsertAccount({ email, password, name, role }) {
  let record;
  try {
    record = await auth.getUserByEmail(email);
  } catch {
    record = await auth.createUser({ email, password, displayName: name });
  }
  await db.collection("users").doc(record.uid).set({
    name,
    email,
    role,
    avatar: { public_id: "default", url: "/images/default-user_1.jpg" },
    createdAt: FieldValue.serverTimestamp(),
  });
  return { uid: record.uid, name };
}

async function main() {
  const accounts = productsOnly ? [] : await Promise.all(ACCOUNTS.map(upsertAccount));
  const shopper = accounts[1];

  const existing = await db.collection("products").get();
  const batch = db.batch();
  existing.docs.forEach((doc) => batch.delete(doc.ref));

  const now = Date.now();
  catalog.forEach((product, index) => {
    const demo = shopper && DEMO_REVIEWS[product.name];
    const reviews = demo
      ? [{ _id: shopper.uid, user: shopper.uid, name: shopper.name, rating: demo[0], comment: demo[1] }]
      : [];
    batch.set(db.collection("products").doc(), {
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
      numOfReviews: reviews.length,
      rating: demo ? demo[0] : 0,
      // Spread timestamps so "newest first" keeps the catalog order.
      createdAt: Timestamp.fromMillis(now - index * 1000),
    });
  });
  await batch.commit();

  console.log(`Seeded ${catalog.length} products and ${accounts.length} accounts.`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error);
    process.exit(1);
  }
);
