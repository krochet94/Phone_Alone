import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";

// Public web config (safe to ship). In local dev the app talks to the
// Firebase emulators under the demo project, so no real keys are needed.
const useEmulators = import.meta.env.VITE_USE_EMULATORS === "true";

const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-api-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo-phone-alone",
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
});

export const auth = getAuth(app);

if (useEmulators) {
  // VITE_AUTH_EMULATOR_URL lets the emulators run on spare ports when 9099 is taken.
  const authEmulator = import.meta.env.VITE_AUTH_EMULATOR_URL || "http://127.0.0.1:9099";
  connectAuthEmulator(auth, authEmulator, { disableWarnings: true });
}
