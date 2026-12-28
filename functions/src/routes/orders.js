const { Router } = require("express");
const { FieldValue } = require("firebase-admin/firestore");
const { db } = require("../firebase");
const { authenticate, authorizeRoles, customerOnly } = require("../middleware/auth");
const { HttpError, notFound } = require("../lib/http");
const { serializeDoc } = require("../lib/serialize");
const { redactOrder } = require("../lib/redact");
const { calculateTotals, toCents } = require("../lib/pricing");
const {
  parseCartLines,
  parseShippingInfo,
  requireString,
  ORDER_STATUSES,
} = require("../lib/validate");

const products = db.collection("products");
const orders = db.collection("orders");
const adminOnly = [authenticate, authorizeRoles("admin")];

// Turns cart lines into priced order items using catalog data, never client prices.
// `read` is either a transaction's get or a plain document get.
async function priceCart(lines, read) {
  const snaps = await Promise.all(lines.map((line) => read(products.doc(line.product))));
  const items = snaps.map((snap, i) => {
    if (!snap.exists) throw new HttpError("A product in your cart no longer exists", 400);
    const product = snap.data();
    if (product.stock < lines[i].quantity) {
      throw new HttpError(`Only ${product.stock} left of ${product.name}`, 409);
    }
    return {
      ref: snap.ref,
      stock: product.stock,
      item: {
        product: snap.id,
        name: product.name,
        price: product.price,
        image: (product.images && product.images[0] && product.images[0].url) || "",
        quantity: lines[i].quantity,
      },
    };
  });
  const orderItems = items.map((entry) => entry.item);
  return { items, orderItems, totals: calculateTotals(orderItems) };
}

function requireStripe(stripe) {
  if (!stripe) {
    throw new HttpError("Payments are not configured on this server", 503);
  }
  return stripe;
}

module.exports = function ordersRouter({ stripe }) {
  const router = Router();

  // Step 1 of checkout: the server prices the cart and opens a Stripe PaymentIntent.
  router.post("/payment/process", customerOnly, async (req, res) => {
    const client = requireStripe(stripe);
    const lines = parseCartLines(req.body.orderItems);
    const { totals } = await priceCart(lines, (ref) => ref.get());

    const intent = await client.paymentIntents.create({
      amount: toCents(totals.totalPrice),
      currency: "usd",
      // Card only: the page uses the card form. Stripe API 2026-12-16 renamed
      // payment_method_types (F-012).
      allowed_payment_method_types: ["card"],
      metadata: { uid: req.user._id },
    });
    res.json({ success: true, client_secret: intent.client_secret, ...totals });
  });

  // Step 2: after Stripe confirms the card, the order is created in a transaction
  // that re-prices the cart, checks the paid amount and decrements stock.
  router.post("/order/new", customerOnly, async (req, res) => {
    const client = requireStripe(stripe);
    const lines = parseCartLines(req.body.orderItems);
    const shippingInfo = parseShippingInfo(req.body.shippingInfo);
    const paymentId = requireString(
      req.body.paymentInfo && req.body.paymentInfo.id,
      "a payment id",
      255
    );

    const intent = await client.paymentIntents.retrieve(paymentId);
    if (intent.status !== "succeeded") {
      throw new HttpError("Payment has not been completed", 402);
    }
    if (!intent.metadata || intent.metadata.uid !== req.user._id) {
      throw new HttpError("This payment belongs to another account", 403);
    }

    // The PaymentIntent id is the order id, so one payment can never create two orders.
    const ref = orders.doc(intent.id);
    await db.runTransaction(async (tx) => {
      if ((await tx.get(ref)).exists) {
        throw new HttpError("An order already exists for this payment", 409);
      }
      const { items, orderItems, totals } = await priceCart(lines, (r) => tx.get(r));
      if (toCents(totals.totalPrice) !== intent.amount) {
        throw new HttpError("Paid amount does not match the order total", 409);
      }
      for (const { ref: productRef, stock, item } of items) {
        tx.update(productRef, { stock: stock - item.quantity });
      }
      tx.set(ref, {
        user: req.user._id,
        userName: req.user.name,
        userEmail: req.user.email,
        orderItems,
        shippingInfo,
        ...totals,
        paymentInfo: { id: intent.id, status: intent.status },
        paidAt: FieldValue.serverTimestamp(),
        orderStatus: "Processing",
        createdAt: FieldValue.serverTimestamp(),
      });
    });

    res.status(201).json({ success: true, order: present(await ref.get()) });
  });

  router.get("/orders/me", customerOnly, async (req, res) => {
    const snap = await orders.where("user", "==", req.user._id).get();
    const list = snap.docs.map(present).sort(byNewest);
    res.json({ success: true, orders: list });
  });

  router.get("/order/:id", authenticate, async (req, res) => {
    const snap = await orders.doc(req.params.id).get();
    if (!snap.exists) throw notFound("Order");
    if (snap.data().user !== req.user._id && req.user.role !== "admin") {
      throw notFound("Order"); // do not reveal other users' order ids
    }
    res.json({ success: true, order: redactOrder(present(snap), req.user) });
  });

  router.get("/admin/orders", adminOnly, async (req, res) => {
    const snap = await orders.get();
    const list = snap.docs.map((d) => redactOrder(present(d), req.user)).sort(byNewest);
    const totalAmount = list.reduce((sum, order) => sum + order.totalPrice, 0);
    res.json({ success: true, totalAmount, orders: list });
  });

  router.put("/admin/order/:id", adminOnly, async (req, res) => {
    const status = req.body.status;
    if (!ORDER_STATUSES.includes(status)) {
      throw new HttpError(`Status must be one of: ${ORDER_STATUSES.join(", ")}`, 400);
    }
    const ref = orders.doc(req.params.id);
    const snap = await ref.get();
    if (!snap.exists) throw notFound("Order");
    if (snap.data().orderStatus === "Delivered") {
      throw new HttpError("This order was already delivered", 400);
    }
    await ref.update({
      orderStatus: status,
      ...(status === "Shipped" ? { shippedAt: FieldValue.serverTimestamp() } : {}),
      ...(status === "Delivered" ? { deliveredAt: FieldValue.serverTimestamp() } : {}),
    });
    res.json({ success: true });
  });

  router.delete("/admin/order/:id", adminOnly, async (req, res) => {
    const ref = orders.doc(req.params.id);
    if (!(await ref.get()).exists) throw notFound("Order");
    await ref.delete();
    res.json({ success: true });
  });

  return router;
};

// Keeps the `order.user = { _id, name, email }` shape the client expects.
function present(snap) {
  const order = serializeDoc(snap);
  const { userName, userEmail, ...rest } = order;
  return { ...rest, user: { _id: order.user, name: userName, email: userEmail } };
}

function byNewest(a, b) {
  return String(b.createdAt).localeCompare(String(a.createdAt));
}
