import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import helpers from "./helpers.js";
import { createApp } from "../src/app.js";

const { resetEmulators, createUser, addProduct, fakeStripe, db } = helpers;
const bearer = (token) => ({ Authorization: `Bearer ${token}` });
const shipping = { address: "1 Main St", city: "Manila", phoneNo: "09171234567", postalCode: "1000", country: "Philippines" };

let stripe;
let app;

beforeEach(async () => {
  await resetEmulators();
  stripe = fakeStripe();
  app = createApp({ stripe });
});

describe("catalog", () => {
  it("lists, filters and fetches products", async () => {
    const id = await addProduct({ name: "Galaxy S21", price: 900 });
    await addProduct({ name: "iPhone SE", brand: "Apple", price: 400 });

    const all = await request(app).get("/api/v1/products").expect(200);
    expect(all.body).toMatchObject({ productCount: 2, filteredProductCount: 2, resPerPage: 8 });
    expect(all.body.brands).toEqual(["Samsung", "Apple"]);

    const cheap = await request(app).get("/api/v1/products?price[lte]=500").expect(200);
    expect(cheap.body.products.map((p) => p.name)).toEqual(["iPhone SE"]);

    const one = await request(app).get(`/api/v1/product/${id}`).expect(200);
    expect(one.body.product).toMatchObject({ _id: id, name: "Galaxy S21" });
  });

  it("lists every brand a product may use", async () => {
    const res = await request(app).get("/api/v1/brands").expect(200);
    expect(res.body.brands).toContain("Apple");
    expect(res.body.brands.at(-1)).toBe("Others");
  });

  it("returns 404 JSON for unknown products and routes", async () => {
    const res = await request(app).get("/api/v1/product/nope").expect(404);
    expect(res.body).toEqual({ success: false, message: "Product not found" });
    await request(app).get("/api/v1/does-not-exist").expect(404);
  });
});

describe("accounts and roles", () => {
  it("registers a user who can then read their profile", async () => {
    const res = await request(app)
      .post("/api/v1/register")
      .send({ name: "Ana", email: "ana@example.test", password: "secret123" })
      .expect(201);
    expect(res.body.user).toMatchObject({ name: "Ana", role: "user" });

    const token = await helpers.signIn("ana@example.test", "secret123");
    const me = await request(app).get("/api/v1/me").set(bearer(token)).expect(200);
    expect(me.body.user.email).toBe("ana@example.test");
  });

  it("rejects duplicate emails and short passwords", async () => {
    await createUser({ email: "dup@example.test" });
    await request(app).post("/api/v1/register").send({ name: "X", email: "dup@example.test", password: "secret123" }).expect(400);
    await request(app).post("/api/v1/register").send({ name: "X", email: "new@example.test", password: "123" }).expect(400);
  });

  it("requires a valid token and the admin role", async () => {
    await request(app).get("/api/v1/me").expect(401);
    await request(app).get("/api/v1/me").set(bearer("garbage")).expect(401);

    const user = await createUser({ email: "user@example.test" });
    const admin = await createUser({ email: "admin@example.test", role: "admin" });
    await request(app).get("/api/v1/admin/users").set(bearer(user.token)).expect(403);
    const list = await request(app).get("/api/v1/admin/users").set(bearer(admin.token)).expect(200);
    expect(list.body.users).toHaveLength(2);
  });

  it("stops an admin from demoting or deleting themselves", async () => {
    const admin = await createUser({ email: "boss@example.test", role: "admin" });
    await request(app)
      .put(`/api/v1/admin/user/${admin.uid}`)
      .set(bearer(admin.token))
      .send({ name: "Boss", email: "boss@example.test", role: "user" })
      .expect(400);
    await request(app).delete(`/api/v1/admin/user/${admin.uid}`).set(bearer(admin.token)).expect(400);
  });
});

describe("admin products", () => {
  it("validates product input", async () => {
    const admin = await createUser({ email: "admin@example.test", role: "admin" });
    const res = await request(app)
      .post("/api/v1/admin/product/new")
      .set(bearer(admin.token))
      .send({ name: "No brand", price: 10 })
      .expect(400);
    expect(res.body.success).toBe(false);
  });

  it("uploads product images to Storage", async () => {
    const admin = await createUser({ email: "admin@example.test", role: "admin" });
    const pixel =
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
    const res = await request(app)
      .post("/api/v1/admin/product/new")
      .set(bearer(admin.token))
      .send({
        name: "Pixel Test",
        brand: "Others",
        price: 199,
        description: "Test",
        seller: "Store",
        stock: 3,
        specs: JSON.stringify({ processor: "T1", memory: 4, storage: 64, display: 6, camera: { front: 8, rear: 12 }, os: "Android" }),
        images: [pixel],
      })
      .expect(201);
    const image = res.body.product.images[0];
    expect(image.public_id).toMatch(/^products\/.+\.png$/);
    const file = await fetch(image.url);
    expect(file.status).toBe(200);
  });
});

describe("reviews", () => {
  it("keeps one review per user and recomputes the rating", async () => {
    const productId = await addProduct();
    const a = await createUser({ email: "a@example.test", name: "A" });
    const b = await createUser({ email: "b@example.test", name: "B" });

    await request(app).put("/api/v1/review").set(bearer(a.token)).send({ productId, rating: 5, comment: "Great" }).expect(200);
    await request(app).put("/api/v1/review").set(bearer(b.token)).send({ productId, rating: 3, comment: "Ok" }).expect(200);
    await request(app).put("/api/v1/review").set(bearer(a.token)).send({ productId, rating: 1, comment: "Broke" }).expect(200);

    const product = (await db.collection("products").doc(productId).get()).data();
    expect(product.numOfReviews).toBe(2);
    expect(product.rating).toBe(2);
    expect(product.reviews.every((r) => typeof r.createdAt.toMillis === "function")).toBe(true);
    // The all-reviews feed is for admins only.
    await request(app).get("/api/v1/admin/reviews").set(bearer(a.token)).expect(403);
  });
});

describe("checkout", () => {
  async function pay(token, orderItems) {
    const res = await request(app).post("/api/v1/payment/process").set(bearer(token)).send({ orderItems }).expect(200);
    const id = res.body.client_secret.replace("_secret", "");
    return { id, totals: res.body };
  }

  it("prices the cart on the server, verifies payment and decrements stock", async () => {
    const productId = await addProduct({ price: 100, stock: 5 });
    const user = await createUser({ email: "buyer@example.test" });
    // A tampered client price is ignored: only product id + quantity are used.
    const items = [{ product: productId, quantity: 2, price: 1 }];

    const { id, totals } = await pay(user.token, items);
    expect(totals).toMatchObject({ itemsPrice: 200, shippingPrice: 25, taxPrice: 10, totalPrice: 235 });
    expect(stripe.intents.get(id).amount).toBe(23500);

    // Not paid yet
    await request(app).post("/api/v1/order/new").set(bearer(user.token))
      .send({ orderItems: items, shippingInfo: shipping, paymentInfo: { id } }).expect(402);

    stripe.succeed(id);
    const order = await request(app).post("/api/v1/order/new").set(bearer(user.token))
      .send({ orderItems: items, shippingInfo: shipping, paymentInfo: { id } }).expect(201);
    expect(order.body.order).toMatchObject({ _id: id, totalPrice: 235, orderStatus: "Processing" });
    expect(order.body.order.user).toMatchObject({ _id: user.uid, email: "buyer@example.test" });

    const product = (await db.collection("products").doc(productId).get()).data();
    expect(product.stock).toBe(3);

    // The same payment cannot create a second order
    await request(app).post("/api/v1/order/new").set(bearer(user.token))
      .send({ orderItems: items, shippingInfo: shipping, paymentInfo: { id } }).expect(409);

    const mine = await request(app).get("/api/v1/orders/me").set(bearer(user.token)).expect(200);
    expect(mine.body.orders).toHaveLength(1);
  });

  it("rejects orders whose items differ from what was paid", async () => {
    const productId = await addProduct({ price: 100, stock: 5 });
    const user = await createUser({ email: "sneaky@example.test" });
    const { id } = await pay(user.token, [{ product: productId, quantity: 1 }]);
    stripe.succeed(id);
    await request(app).post("/api/v1/order/new").set(bearer(user.token))
      .send({ orderItems: [{ product: productId, quantity: 3 }], shippingInfo: shipping, paymentInfo: { id } })
      .expect(409);
  });

  it("refuses to sell more than the stock", async () => {
    const productId = await addProduct({ stock: 1 });
    const user = await createUser({ email: "greedy@example.test" });
    await request(app).post("/api/v1/payment/process").set(bearer(user.token))
      .send({ orderItems: [{ product: productId, quantity: 2 }] }).expect(409);
  });

  it("hides other users' orders and answers 503 without Stripe", async () => {
    const productId = await addProduct();
    const owner = await createUser({ email: "owner@example.test" });
    const other = await createUser({ email: "other@example.test" });
    const { id } = await pay(owner.token, [{ product: productId, quantity: 1 }]);
    stripe.succeed(id);
    await request(app).post("/api/v1/order/new").set(bearer(owner.token))
      .send({ orderItems: [{ product: productId, quantity: 1 }], shippingInfo: shipping, paymentInfo: { id } }).expect(201);

    await request(app).get(`/api/v1/order/${id}`).set(bearer(other.token)).expect(404);
    await request(app).get(`/api/v1/order/${id}`).set(bearer(owner.token)).expect(200);

    const noPayments = createApp({ stripe: null });
    await request(noPayments).post("/api/v1/payment/process").set(bearer(owner.token))
      .send({ orderItems: [{ product: productId, quantity: 1 }] }).expect(503);
  });
});
