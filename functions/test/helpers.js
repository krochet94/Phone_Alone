const PROJECT = process.env.GCLOUD_PROJECT || "demo-phone-alone";
const FIRESTORE = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST || "127.0.0.1:9099";

if (!process.env.FIRESTORE_EMULATOR_HOST) {
  throw new Error("Run tests through the emulators: `npm test` from the repo root.");
}

const { auth, db } = require("../src/firebase");

async function resetEmulators() {
  await fetch(
    `http://${FIRESTORE}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`,
    { method: "DELETE" }
  );
  await fetch(`http://${AUTH}/emulator/v1/projects/${PROJECT}/accounts`, {
    method: "DELETE",
  });
}

// Creates an Auth user + profile and returns a real ID token from the Auth emulator.
async function createUser({ uid, email, password = "secret123", name = "Test User", role = "user" }) {
  const record = await auth.createUser({ ...(uid ? { uid } : {}), email, password, displayName: name });
  await db.collection("users").doc(record.uid).set({
    name,
    email,
    role,
    avatar: { public_id: "default", url: "/images/default-user_1.jpg" },
    createdAt: new Date(),
  });
  return { uid: record.uid, token: await signIn(email, password) };
}

async function signIn(email, password) {
  const res = await fetch(
    `http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake-api-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, returnSecureToken: true }),
    }
  );
  const body = await res.json();
  if (!body.idToken) throw new Error(`Sign-in failed: ${JSON.stringify(body)}`);
  return body.idToken;
}

async function addProduct(overrides = {}) {
  const ref = db.collection("products").doc();
  await ref.set({
    name: "Test Phone",
    brand: "Samsung",
    price: 100,
    description: "A phone",
    seller: "Test Seller",
    stock: 5,
    specs: { processor: "X1", memory: 8, storage: 128, display: 6.1, camera: { front: 12, rear: 48 }, os: "Android" },
    images: [{ public_id: "seed", url: "https://example.com/p.jpg" }],
    reviews: [],
    numOfReviews: 0,
    rating: 0,
    createdAt: new Date(),
    ...overrides,
  });
  return ref.id;
}

// Minimal stand-in for the Stripe SDK: intents are stored in memory and
// `succeed(id)` simulates the customer confirming the card in the browser.
function fakeStripe() {
  const intents = new Map();
  let n = 0;
  return {
    intents,
    paymentIntents: {
      async create(params) {
        const { amount, metadata } = params;
        // Like Stripe API 2026-12-16: the old parameter is refused (F-012).
        if ("payment_method_types" in params) {
          throw Object.assign(new Error("The payment_method_types parameter is no longer supported."), {
            statusCode: 400,
          });
        }
        const id = `pi_test_${++n}`;
        const intent = { id, amount, metadata, status: "requires_payment_method", client_secret: `${id}_secret` };
        intents.set(id, intent);
        return intent;
      },
      async retrieve(id) {
        const intent = intents.get(id);
        if (!intent) throw Object.assign(new Error("No such payment_intent"), { statusCode: 404 });
        return intent;
      },
    },
    succeed(id) {
      intents.get(id).status = "succeeded";
    },
  };
}

// What a visitor can do from the browser with the Firebase SDK, bypassing the API.
async function clientUpdateAccount(idToken, changes) {
  const res = await fetch(
    `http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:update?key=fake-api-key`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, ...changes, returnSecureToken: true }),
    }
  );
  const body = await res.json();
  if (body.error) throw new Error(`Account update failed: ${JSON.stringify(body.error)}`);
  return body;
}

module.exports = { resetEmulators, createUser, signIn, addProduct, fakeStripe, clientUpdateAccount, auth, db };
