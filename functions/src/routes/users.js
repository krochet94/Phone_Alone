const { Router } = require("express");
const { FieldValue } = require("firebase-admin/firestore");
const { auth, db } = require("../firebase");
const { authenticate, authorizeRoles, customerOnly } = require("../middleware/auth");
const { HttpError, notFound } = require("../lib/http");
const { serializeDoc } = require("../lib/serialize");
const { requireEmail, requireString, parseShippingInfo, ROLES } = require("../lib/validate");
const { uploadDataUrl, deleteImage } = require("../lib/storage");
const { isDemoUid, isDemoAdminUid, isAnyDemoEmail, DEMO_LOCKED } = require("../lib/demo");
const { redactUser } = require("../lib/redact");

const router = Router();
const users = db.collection("users");
const adminOnly = [authenticate, authorizeRoles("admin")];
const DEFAULT_AVATAR = { public_id: "default", url: "/images/default-user_1.jpg" };

const AUTH_ERRORS = {
  "auth/email-already-exists": "This email is already registered",
  "auth/invalid-password": "Your password must be at least 6 characters",
  "auth/invalid-email": "Please enter a valid email",
};

function mapAuthError(error) {
  const message = AUTH_ERRORS[error.code || (error.errorInfo && error.errorInfo.code)];
  return message ? new HttpError(message, 400) : error;
}

const publicUser = (snap) => {
  const user = serializeDoc(snap);
  if (isDemoUid(snap.id)) return { ...user, demo: true };
  if (isDemoAdminUid(snap.id)) return { ...user, role: "admin", demoAdmin: true };
  return user;
};

// The demo account is shared by every portfolio visitor: nobody may change or delete it.
function refuseDemo(uid) {
  if (isDemoUid(uid) || isDemoAdminUid(uid)) throw new HttpError(DEMO_LOCKED, 403);
}

// Sign-up creates the Firebase Auth account and the profile document together.
// Sign-in, sign-out and password reset happen in the client with the Firebase SDK.
router.post("/register", async (req, res) => {
  const name = requireString(req.body.name, "your name", 30);
  const email = requireEmail(req.body.email);
  if (isAnyDemoEmail(email)) throw new HttpError("This email is already registered", 400);
  const password = requireString(req.body.password, "your password", 128);
  if (password.length < 6) {
    throw new HttpError("Your password must be at least 6 characters", 400);
  }

  let record;
  try {
    record = await auth.createUser({ email, password, displayName: name });
  } catch (error) {
    throw mapAuthError(error);
  }

  try {
    const avatar = req.body.avatar
      ? await uploadDataUrl(req.body.avatar, "avatars")
      : DEFAULT_AVATAR;
    await users.doc(record.uid).set({
      name,
      email,
      avatar,
      role: "user",
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    await auth.deleteUser(record.uid); // keep Auth and Firestore in step
    throw error;
  }

  res.status(201).json({ success: true, user: publicUser(await users.doc(record.uid).get()) });
});

router.get("/me", authenticate, async (req, res) => {
  res.json({ success: true, user: publicUser(await users.doc(req.user._id).get()) });
});

router.put("/me/update", authenticate, async (req, res) => {
  refuseDemo(req.user._id);
  const name = requireString(req.body.name, "your name", 30);
  const email = requireEmail(req.body.email);
  const update = { name, email };

  if (email !== req.user.email || name !== req.user.name) {
    try {
      await auth.updateUser(req.user._id, { email, displayName: name });
    } catch (error) {
      throw mapAuthError(error);
    }
  }
  if (req.body.avatar) {
    update.avatar = await uploadDataUrl(req.body.avatar, "avatars");
    await deleteImage(req.user.avatar);
  }

  await users.doc(req.user._id).update(update);
  res.json({ success: true, user: publicUser(await users.doc(req.user._id).get()) });
});

// The default shipping address, used to prefill checkout.
router.put("/me/shipping", customerOnly, async (req, res) => {
  refuseDemo(req.user._id);
  const shippingInfo = parseShippingInfo(req.body.shippingInfo);
  await users.doc(req.user._id).update({ shippingInfo });
  res.json({ success: true, user: publicUser(await users.doc(req.user._id).get()) });
});

// Every review the signed-in customer wrote, newest product first. Includes the
// demo account's reviews, which the public catalog leaves out.
router.get("/me/reviews", customerOnly, async (req, res) => {
  const snap = await db.collection("products").orderBy("createdAt", "desc").get();
  const reviews = [];
  for (const doc of snap.docs) {
    const product = doc.data();
    const review = (product.reviews || []).find((r) => r.user === req.user._id);
    if (!review) continue;
    reviews.push({
      product: { _id: doc.id, name: product.name, image: (product.images && product.images[0] && product.images[0].url) || "", room: product.room || null },
      rating: review.rating,
      comment: review.comment,
      hidden: Boolean(review.demo),
    });
  }
  res.json({ success: true, reviews });
});

router.get("/admin/users", adminOnly, async (req, res) => {
  const snap = await users.orderBy("createdAt", "desc").get();
  res.json({ success: true, users: snap.docs.map((d) => redactUser(publicUser(d), req.user)) });
});

router.get("/admin/user/:id", adminOnly, async (req, res) => {
  const snap = await users.doc(req.params.id).get();
  if (!snap.exists) throw notFound("User");
  res.json({ success: true, user: redactUser(publicUser(snap), req.user) });
});

router.put("/admin/user/:id", adminOnly, async (req, res) => {
  refuseDemo(req.params.id);
  const ref = users.doc(req.params.id);
  const snap = await ref.get();
  if (!snap.exists) throw notFound("User");

  const role = req.body.role;
  if (!ROLES.includes(role)) throw new HttpError("Role must be user or admin", 400);
  if (req.params.id === req.user._id && role !== "admin") {
    throw new HttpError("You cannot remove your own admin role", 400);
  }
  const name = requireString(req.body.name, "a name", 30);
  const email = requireEmail(req.body.email);

  try {
    await auth.updateUser(req.params.id, { email, displayName: name });
  } catch (error) {
    throw mapAuthError(error);
  }
  await ref.update({ name, email, role });
  res.json({ success: true });
});

router.delete("/admin/user/:id", adminOnly, async (req, res) => {
  refuseDemo(req.params.id);
  if (req.params.id === req.user._id) {
    throw new HttpError("You cannot delete your own account here", 400);
  }
  const ref = users.doc(req.params.id);
  const snap = await ref.get();
  if (!snap.exists) throw notFound("User");

  await auth.deleteUser(req.params.id).catch((error) => {
    if (error.code !== "auth/user-not-found") throw error;
  });
  await ref.delete();
  await deleteImage(snap.data().avatar);
  res.json({ success: true });
});

module.exports = router;
