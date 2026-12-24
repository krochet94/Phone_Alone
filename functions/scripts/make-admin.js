/* Gives an existing account the admin role (it must have signed up on the site).
 *
 * Emulators:     FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
 *                GCLOUD_PROJECT=demo-phone-alone node scripts/make-admin.js <email>
 * Real project:  GCLOUD_PROJECT=<id> node scripts/make-admin.js <email>
 */
const email = process.argv[2];
if (!email) {
  console.error("Usage: node scripts/make-admin.js <email>");
  process.exit(1);
}

const { auth, db } = require("../src/firebase");

async function main() {
  const record = await auth.getUserByEmail(email);
  const ref = db.collection("users").doc(record.uid);
  if (!(await ref.get()).exists) throw new Error(`${email} has no profile yet: sign up on the site first.`);
  await ref.update({ role: "admin" });
  console.log(`${email} is now an admin.`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error.message || error);
    process.exit(1);
  },
);
