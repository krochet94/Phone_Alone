const { auth, db } = require("../firebase");
const { HttpError } = require("../lib/http");
const { isDemoUid } = require("../lib/demo");

// Verifies the Firebase ID token sent by the client and loads the user profile.
async function authenticate(req, res, next) {
  const match = /^Bearer (.+)$/.exec(req.headers.authorization || "");
  if (!match) {
    throw new HttpError("Login first to access this resource", 401);
  }

  let decoded;
  try {
    decoded = await auth.verifyIdToken(match[1]);
  } catch {
    throw new HttpError("Your session has expired, please log in again", 401);
  }

  const snap = await db.collection("users").doc(decoded.uid).get();
  if (!snap.exists) {
    throw new HttpError("User profile not found", 401);
  }

  req.user = { _id: snap.id, ...snap.data(), demo: isDemoUid(snap.id) };
  next();
}

const authorizeRoles =
  (...roles) =>
  (req, res, next) => {
    // The public demo login never gets admin rights, whatever its profile says.
    if (req.user.demo || !roles.includes(req.user.role)) {
      throw new HttpError(
        `Role (${req.user.demo ? "demo" : req.user.role}) is not allowed to access this resource`,
        403
      );
    }
    next();
  };

module.exports = { authenticate, authorizeRoles };
