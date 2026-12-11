const { initializeApp, getApps } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");
const { getStorage } = require("firebase-admin/storage");

// Inside Cloud Functions (and the Functions emulator) FIREBASE_CONFIG carries the
// project id and default bucket. Tests and scripts fall back to the demo project.
if (!getApps().length) {
  if (process.env.FIREBASE_CONFIG) {
    initializeApp();
  } else {
    const projectId =
      process.env.GCLOUD_PROJECT ||
      process.env.GOOGLE_CLOUD_PROJECT ||
      "demo-phone-alone";
    initializeApp({
      projectId,
      storageBucket: process.env.STORAGE_BUCKET || `${projectId}.appspot.com`,
    });
  }
}

const db = getFirestore();
const auth = getAuth();
const bucket = getStorage().bucket();

module.exports = { db, auth, bucket };
