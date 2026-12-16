const { Router } = require("express");
const { FieldValue } = require("firebase-admin/firestore");
const { db } = require("../firebase");
const { authenticate, authorizeRoles } = require("../middleware/auth");
const { HttpError, notFound } = require("../lib/http");
const { serializeDoc } = require("../lib/serialize");
const { filterProducts, paginate, RES_PER_PAGE } = require("../lib/productQuery");
const { BRANDS, parseProduct, parseImages, requireNumber, requireString } = require("../lib/validate");
const { uploadDataUrl, deleteImage } = require("../lib/storage");

const router = Router();
const products = db.collection("products");
const adminOnly = [authenticate, authorizeRoles("admin")];

async function listAll() {
  const snap = await products.orderBy("createdAt", "desc").get();
  return snap.docs.map(serializeDoc);
}

async function getProductOr404(id) {
  const snap = await products.doc(String(id)).get();
  if (!snap.exists) throw notFound("Product");
  return snap;
}

const uploadAll = (images) =>
  Promise.all(images.map((image) => uploadDataUrl(image, "products")));

const averageRating = (reviews) =>
  reviews.length === 0
    ? 0
    : reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

// Brands that have at least one product, in the order of the BRANDS list
// ("Others" last), so the catalog filter never offers an empty brand.
const brandsInCatalog = (all) => {
  const present = new Set(all.map((p) => p.brand));
  return BRANDS.filter((brand) => present.has(brand));
};

// GET /products?keyword=&brand=&page=&price[gte]=&rating[gte]=&specs.memory[gte]=
router.get("/products", async (req, res) => {
  const all = await listAll();
  const filtered = filterProducts(all, req.query);
  res.json({
    success: true,
    productCount: all.length,
    resPerPage: RES_PER_PAGE,
    filteredProductCount: filtered.length,
    brands: brandsInCatalog(all),
    products: paginate(filtered, req.query.page),
  });
});

// Every brand a product may be saved with (the admin forms use this list).
router.get("/brands", (req, res) => {
  res.json({ success: true, brands: BRANDS });
});

router.get("/product/:id", async (req, res) => {
  const snap = await getProductOr404(req.params.id);
  res.json({ success: true, product: serializeDoc(snap) });
});

router.get("/admin/products", adminOnly, async (req, res) => {
  res.json({ success: true, products: await listAll() });
});

router.post("/admin/product/new", adminOnly, async (req, res) => {
  const data = parseProduct(req.body);
  const images = parseImages(req.body.images);
  if (!images) throw new HttpError("Please add at least one product image", 400);

  const ref = products.doc();
  await ref.set({
    ...data,
    images: await uploadAll(images),
    rating: 0,
    numOfReviews: 0,
    reviews: [],
    createdBy: req.user._id,
    createdAt: FieldValue.serverTimestamp(),
  });
  res.status(201).json({ success: true, product: serializeDoc(await ref.get()) });
});

router.put("/admin/product/:id", adminOnly, async (req, res) => {
  const snap = await getProductOr404(req.params.id);
  const update = parseProduct(req.body);
  const images = parseImages(req.body.images);
  if (images) {
    update.images = await uploadAll(images);
    await Promise.all((snap.data().images || []).map(deleteImage));
  }
  await snap.ref.update({ ...update, updatedAt: FieldValue.serverTimestamp() });
  res.json({ success: true, product: serializeDoc(await snap.ref.get()) });
});

router.delete("/admin/product/:id", adminOnly, async (req, res) => {
  const snap = await getProductOr404(req.params.id);
  await snap.ref.delete();
  await Promise.all((snap.data().images || []).map(deleteImage));
  res.json({ success: true, message: "Product successfully removed" });
});

// One review per user: the review id is the reviewer's uid, so re-reviewing edits it.
router.put("/review", authenticate, async (req, res) => {
  const rating = requireNumber(req.body.rating, "a rating", { min: 1, max: 5 });
  const comment = requireString(req.body.comment, "a comment", 1000);
  const ref = products.doc(requireString(req.body.productId, "a product id", 128));

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw notFound("Product");
    const reviews = (snap.data().reviews || []).filter((r) => r.user !== req.user._id);
    reviews.push({
      _id: req.user._id,
      user: req.user._id,
      name: req.user.name,
      rating,
      comment,
    });
    tx.update(ref, {
      reviews,
      numOfReviews: reviews.length,
      rating: averageRating(reviews),
    });
  });
  res.json({ success: true });
});

router.get("/reviews", adminOnly, async (req, res) => {
  const snap = await getProductOr404(req.query.id);
  res.json({ success: true, reviews: snap.data().reviews || [] });
});

router.delete("/reviews", adminOnly, async (req, res) => {
  const ref = products.doc(String(req.query.productId));
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw notFound("Product");
    const reviews = (snap.data().reviews || []).filter(
      (r) => r._id !== String(req.query.id)
    );
    tx.update(ref, {
      reviews,
      numOfReviews: reviews.length,
      rating: averageRating(reviews),
    });
  });
  res.json({ success: true });
});

module.exports = router;
