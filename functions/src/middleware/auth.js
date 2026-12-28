const { auth, db } = require("../firebase");
const { HttpError } = require("../lib/http");
const { isDemoUid, isDemoAdminUid, DEMO_ADMIN_LOCKED } = require("../lib/demo");

const READS = new Set(["GET", "HEAD", "OPTIONS"]);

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
  // The public demo admin may look at everything and change nothing. Checked
  // here, for every signed-in route, so a new write route is locked by default.
  if (isDemoAdminUid(snap.id)) {
    req.user.role = "admin";
    req.user.demoAdmin = true;
    if (!READS.has(req.method)) throw new HttpError(DEMO_ADMIN_LOCKED, 403);
  }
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

// Shopper-only routes (checkout, own orders, wishlist, reviews, saved address).
// Admins browse the store view-only, so their token is refused here; this
// runs after `authenticate`.
function customersOnly(req, res, next) {
  if (req.user.role === "admin") {
    throw new HttpError("Admin accounts browse the store view-only", 403);
  }
  next();
}

// The usual pair for a shopper route.
const customerOnly = [authenticate, customersOnly];

module.exports = { authenticate, authorizeRoles, customersOnly, customerOnly };
