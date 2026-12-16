import axios from "axios";
import { signOut } from "firebase/auth";
import { auth } from "./firebase";

// FormData from the existing forms becomes JSON (repeated keys become arrays),
// because the Cloud Function API accepts JSON bodies only.
function formDataToObject(formData) {
  const result = {};
  for (const [key, value] of formData.entries()) {
    if (key in result) {
      result[key] = [].concat(result[key], value);
    } else {
      result[key] = value;
    }
  }
  return result;
}

axios.interceptors.request.use(async (config) => {
  if (config.data instanceof FormData) {
    config.data = formDataToObject(config.data);
    config.headers["Content-Type"] = "application/json";
  }
  const user = auth.currentUser;
  if (user) {
    try {
      config.headers.Authorization = `Bearer ${await user.getIdToken()}`;
    } catch {
      // The saved session can no longer be refreshed (expired, revoked, or the
      // emulator was reset). Drop it and send the request signed out, so public
      // pages keep working and private ones answer 401 instead of never loading.
      await signOut(auth).catch(() => {});
    }
  }
  return config;
});

const FIREBASE_MESSAGES = {
  "auth/invalid-credential": "Invalid email or password",
  "auth/wrong-password": "Invalid email or password",
  "auth/user-not-found": "Invalid email or password",
  "auth/invalid-email": "Please enter a valid email",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again",
  "auth/weak-password": "Your password must be at least 6 characters",
  "auth/requires-recent-login": "Please log in again before changing your password",
  "auth/network-request-failed": "Network error. Check your connection",
};

// One place to turn API, Firebase and network errors into a readable message.
export function errorMessage(error) {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.code && FIREBASE_MESSAGES[error.code]) return FIREBASE_MESSAGES[error.code];
  if (error?.response) return `Request failed (${error.response.status})`;
  return error?.message || "Something went wrong";
}
