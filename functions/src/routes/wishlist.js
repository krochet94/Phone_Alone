const { Router } = require("express");
const { FieldValue } = require("firebase-admin/firestore");
const { db } = require("../firebase");
const { authenticate } = require("../middleware/auth");
const { HttpError, notFound } = require("../lib/http");
const { productSummary } = require("../lib/summary");

// Saved phones, kept on the profile as a list of product ids. The demo
// customer may use it (the hourly reset puts its sample list back); the demo
// admin cannot (its writes stop in `authenticate`).
const router = Router();
const users = db.collection("users");
const products = db.collection("products");
const MAX_SAVED = 50;

async function savedProducts(ids) {
  if (!ids.length) return [];
  const snaps = await db.getAll(...ids.map((id) => products.doc(id)));
  return snaps.filter((s) => s.exists).map(productSummary);
}

const reply = async (res, uid) => {
  const ids = (await users.doc(uid).get()).data().wishlist || [];
  res.json({ success: true, ids, products: await savedProducts(ids) });
};

const productId = (req) => {
  const id = String(req.params.id || "");
  if (!/^[\w-]{1,80}$/.test(id)) throw new HttpError("Invalid product id", 400);
  return id;
};

router.get("/me/wishlist", authenticate, (req, res) => reply(res, req.user._id));

router.put("/me/wishlist/:id", authenticate, async (req, res) => {
  const id = productId(req);
  if (!(await products.doc(id).get()).exists) throw notFound("Product");
  const current = req.user.wishlist || [];
  if (!current.includes(id) && current.length >= MAX_SAVED) {
    throw new HttpError(`You can save up to ${MAX_SAVED} phones`, 400);
  }
  await users.doc(req.user._id).update({ wishlist: FieldValue.arrayUnion(id) });
  await reply(res, req.user._id);
});

router.delete("/me/wishlist/:id", authenticate, async (req, res) => {
  await users.doc(req.user._id).update({ wishlist: FieldValue.arrayRemove(productId(req)) });
  await reply(res, req.user._id);
});

module.exports = router;
