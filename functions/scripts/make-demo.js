/* Creates (or repairs) the public portfolio demo customer and prints its uid.
 * The password comes from the DEMO_PASSWORD environment variable, never an
 * argument, and must be one used nowhere else: it will be public.
 *
 * Emulators:     FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
 *                GCLOUD_PROJECT=demo-phone-alone DEMO_PASSWORD=... node scripts/make-demo.js
 * Real project:  GCLOUD_PROJECT=<id> DEMO_PASSWORD=... node scripts/make-demo.js
 * Optional:      DEMO_EMAIL (default demo@phonealone.test), DEMO_NAME (default Demo Customer),
 *                DEMO_UID (fixed uid for a new account, handy on the emulators)
 */
const { auth, db } = require("../src/firebase");
const { FieldValue } = require("firebase-admin/firestore");

const email = (process.env.DEMO_EMAIL || "demo@phonealone.test").toLowerCase();
const name = process.env.DEMO_NAME || "Demo Customer";
const password = process.env.DEMO_PASSWORD;

async function main() {
  if (!password || password.length < 8) throw new Error("Set DEMO_PASSWORD (8+ characters) first.");

  let record;
  try {
    record = await auth.getUserByEmail(email);
    record = await auth.updateUser(record.uid, { password, displayName: name, disabled: false });
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    const uid = process.env.DEMO_UID || undefined;
    record = await auth.createUser({ ...(uid ? { uid } : {}), email, password, displayName: name });
  }

  const ref = db.collection("users").doc(record.uid);
  const snap = await ref.get();
  if (snap.exists && snap.data().role === "admin") throw new Error(`${email} is an admin: pick another email.`);
  await ref.set(
    {
      name,
      email,
      role: "user",
      avatar: { public_id: "default", url: "/images/default-user_1.jpg" },
      ...(snap.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    },
    { merge: true },
  );

  console.log(`Demo customer ready: ${email}`);
  console.log(`Put this line in functions/.env.<project-id> (e.g. functions/.env.phonealone):`);
  console.log(`DEMO_UID=${record.uid}`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error.message || error);
    process.exit(1);
  },
);
