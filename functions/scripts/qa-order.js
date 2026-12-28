/* Emulators only: places one Processing order for the seeded shopper, as if a
 * payment had gone through, so QA can test the writable order status checks
 * without Stripe keys.  npm run qa:order  (repo root, emulators + seed running)
 *
 * The order is a normal customer order (not `sample`), its address starts with
 * QA-TEST, its id with `qa-test-`, and stock is left unchanged.
 */
const usingEmulators = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const project = process.env.GCLOUD_PROJECT || "";
if (!usingEmulators || !project.startsWith("demo-")) {
  console.error("Refusing: qa-order runs only against the emulators (demo-* project).");
  process.exit(1);
}

const { FieldValue } = require("firebase-admin/firestore");
const { auth, db } = require("../src/firebase");
const catalog = require("../src/data/products.json");
const { calculateTotals } = require("../src/lib/pricing");

const EMAIL = process.env.QA_ORDER_EMAIL || "shopper@phonealone.test";
const PRODUCT = process.env.QA_ORDER_PRODUCT || "google-pixel-9a";

async function main() {
  const user = await auth.getUserByEmail(EMAIL);
  const product = catalog.find((p) => p.id === PRODUCT);
  if (!product) throw new Error(`Unknown catalog id ${PRODUCT}`);
  const items = [{ product: product.id, name: product.name, price: product.price, image: product.images[0].url, quantity: 1 }];
  const id = `qa-test-${Date.now()}`;
  await db.collection("orders").doc(id).set({
    user: user.uid,
    userName: user.displayName || "Demo Shopper",
    userEmail: EMAIL,
    orderItems: items,
    shippingInfo: { address: "QA-TEST 1 Main St", city: "Manila", postalCode: "1000", phoneNo: "09170000000", country: "Philippines" },
    ...calculateTotals(items),
    paymentInfo: { id, status: "succeeded" },
    paidAt: FieldValue.serverTimestamp(),
    createdAt: FieldValue.serverTimestamp(),
    orderStatus: "Processing",
  });
  console.log(`QA-TEST order ${id} (Processing) for ${EMAIL}: http://localhost:5173/admin/order/${id}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
