const { randomUUID } = require("node:crypto");
const { bucket } = require("../firebase");
const { HttpError } = require("./http");

const MAX_BYTES = 2 * 1024 * 1024;
const MIME_EXT = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};
const MANAGED_FOLDERS = ["products/", "avatars/"];

function publicUrl(path) {
  const host = process.env.FIREBASE_STORAGE_EMULATOR_HOST
    ? `http://${process.env.FIREBASE_STORAGE_EMULATOR_HOST}`
    : "https://firebasestorage.googleapis.com";
  // Readable without a token because storage.rules allow public reads here.
  return `${host}/v0/b/${bucket.name}/o/${encodeURIComponent(path)}?alt=media`;
}

// Saves a base64 data URL (what the React file inputs produce) to Storage.
async function uploadDataUrl(dataUrl, folder) {
  const match = /^data:(image\/[\w+.-]+);base64,(.+)$/s.exec(String(dataUrl));
  if (!match || !MIME_EXT[match[1]]) {
    throw new HttpError("Images must be JPEG, PNG, WebP or GIF", 400);
  }
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > MAX_BYTES) {
    throw new HttpError("Each image must be 2 MB or smaller", 413);
  }
  const path = `${folder}/${randomUUID()}.${MIME_EXT[match[1]]}`;
  await bucket.file(path).save(buffer, {
    contentType: match[1],
    metadata: { cacheControl: "public, max-age=31536000" },
  });
  return { public_id: path, url: publicUrl(path) };
}

// Only deletes files this API created (seed data may point at external URLs).
async function deleteImage(image) {
  const path = image && image.public_id;
  if (!path || !MANAGED_FOLDERS.some((folder) => path.startsWith(folder))) {
    return;
  }
  await bucket.file(path).delete({ ignoreNotFound: true });
}

module.exports = { uploadDataUrl, deleteImage };
