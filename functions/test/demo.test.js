import { afterEach, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { Timestamp } from "firebase-admin/firestore";
import helpers from "./helpers.js";
import { createApp } from "../src/app.js";
import { runDemoReset, DAY_MS } from "../src/demoReset.js";

const { resetEmulators, createUser, signIn, addProduct, clientUpdateAccount, auth, db } = helpers;
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

const DEMO = { uid: "demo-uid", email: "demo@phonealone.test", name: "Demo Customer", password: "demo-pass-123" };
const reset = (extra = {}) => runDemoReset({ auth, db, password: DEMO.password, ...extra });
const createDemo = () => createUser({ ...DEMO, role: "user" });
const secondTick = () => new Promise((resolve) => setTimeout(resolve, 1100));

let app;

beforeEach(async () => {
  await resetEmulators();
  process.env.DEMO_UID = DEMO.uid;
  app = createApp();
});

afterEach(() => {
  delete process.env.DEMO_UID;
});

describe("demo account lock", () => {
  it("flags the demo profile and refuses profile updates with 403", async () => {
    const { token } = await createDemo();
    const me = await request(app).get("/api/v1/me").set(bearer(token)).expect(200);
    expect(me.body.user.demo).toBe(true);

    const res = await request(app)
      .put("/api/v1/me/update")
      .set(bearer(token))
      .send({ name: "Hacked", email: "hacked@example.test" })
      .expect(403);
    expect(res.body.message).toBe("Demo account: profile changes are off");
    expect((await auth.getUser(DEMO.uid)).email).toBe(DEMO.email);
  });

  it("leaves other customers alone", async () => {
    const { token } = await createUser({ email: "ana@example.test" });
    const me = await request(app).get("/api/v1/me").set(bearer(token)).expect(200);
    expect(me.body.user.demo).toBeUndefined();
    await request(app).put("/api/v1/me/update").set(bearer(token)).send({ name: "Ana", email: "ana@example.test" }).expect(200);
  });

  it("refuses to delete, edit or promote the demo account, even for an admin", async () => {
    await createDemo();
    const { token: admin } = await createUser({ email: "boss@example.test", role: "admin" });

    await request(app).delete(`/api/v1/admin/user/${DEMO.uid}`).set(bearer(admin)).expect(403);
    await request(app)
      .put(`/api/v1/admin/user/${DEMO.uid}`)
      .set(bearer(admin))
      .send({ name: "Demo", email: DEMO.email, role: "admin" })
      .expect(403);
    expect((await db.collection("users").doc(DEMO.uid).get()).data().role).toBe("user");
  });

  it("never gives the demo account admin rights", async () => {
    const { token } = await createDemo();
    await db.collection("users").doc(DEMO.uid).update({ role: "admin" });
    await request(app).get("/api/v1/admin/users").set(bearer(token)).expect(403);
  });

  it("does not let anyone register the demo email", async () => {
    await request(app)
      .post("/api/v1/register")
      .send({ name: "Copycat", email: DEMO.email, password: "secret123" })
      .expect(400);
  });
});

describe("demo reviews", () => {
  it("are stored but hidden from the public and not counted in the rating", async () => {
    const id = await addProduct();
    const { token: demo } = await createDemo();
    const { token: ana } = await createUser({ email: "ana@example.test", name: "Ana" });
    const { token: admin } = await createUser({ email: "boss@example.test", role: "admin" });

    await request(app).put("/api/v1/review").set(bearer(ana)).send({ productId: id, rating: 4, comment: "Good" }).expect(200);
    const saved = await request(app)
      .put("/api/v1/review")
      .set(bearer(demo))
      .send({ productId: id, rating: 1, comment: "Rude text" })
      .expect(200);
    expect(saved.body.hidden).toBe(true);

    const one = await request(app).get(`/api/v1/product/${id}`).expect(200);
    expect(one.body.product).toMatchObject({ rating: 4, numOfReviews: 1 });
    expect(one.body.product.reviews.map((r) => r.name)).toEqual(["Ana"]);

    const list = await request(app).get("/api/v1/products").expect(200);
    expect(JSON.stringify(list.body)).not.toContain("Rude text");

    const forAdmin = await request(app).get(`/api/v1/reviews?id=${id}`).set(bearer(admin)).expect(200);
    expect(forAdmin.body.reviews).toHaveLength(2);

    // The admin feed shows both, flags the demo one and dates them.
    const feed = await request(app).get("/api/v1/admin/reviews").set(bearer(admin)).expect(200);
    const mine = feed.body.reviews.filter((r) => r.product._id === id);
    expect(mine).toHaveLength(2);
    const rude = mine.find((r) => r.comment === "Rude text");
    expect(rude).toMatchObject({ demo: true, product: { _id: id } });
    expect(Number.isNaN(Date.parse(rude.createdAt))).toBe(false);
  });
});

describe("demoReset", () => {
  it("skips itself until the demo account is configured", async () => {
    delete process.env.DEMO_UID;
    expect(await reset()).toEqual({ skipped: true });
  });

  it("is a no-op on a clean account and logs counts only", async () => {
    await createDemo();
    await reset(); // first run records the account's token state
    const token = await signIn(DEMO.email, DEMO.password);
    const logs = [];
    const summary = await reset({ log: (entry) => logs.push(entry) });

    expect(summary).toEqual({
      accountRecreated: 0,
      emailFreed: 0,
      credentialsRestored: 0,
      reviewsDeleted: 0,
      ordersDeleted: 0,
      stockReleased: 0,
      sampleOrders: 5,
    });
    expect(JSON.stringify(logs)).not.toMatch(/demo@|Demo Customer|demo-uid|demo-pass/);
    // A quiet run does not sign the current visitor out.
    await request(app).get("/api/v1/me").set(bearer(token)).expect(200);
  });

  it("undoes a password, email and name change made from the browser", async () => {
    await createDemo();
    await reset();
    const token = await signIn(DEMO.email, DEMO.password);
    await secondTick(); // Auth records token validity in whole seconds
    await clientUpdateAccount(token, { password: "locked-out", displayName: "Vandal" });
    await expect(signIn(DEMO.email, DEMO.password)).rejects.toThrow();

    const summary = await reset();
    expect(summary.credentialsRestored).toBe(1);
    await signIn(DEMO.email, DEMO.password);
    expect((await auth.getUser(DEMO.uid)).displayName).toBe(DEMO.name);

    expect((await reset()).credentialsRestored).toBe(0); // second run: nothing left to do
  });

  it("rewrites the password on the daily forced run even when nothing looks changed", async () => {
    await createDemo();
    await reset();
    expect((await reset({ forcePassword: true })).credentialsRestored).toBe(1);
    await signIn(DEMO.email, DEMO.password);
  });

  it("frees the demo email if another account took it", async () => {
    await createDemo();
    await reset();
    await clientUpdateAccount(await signIn(DEMO.email, DEMO.password), { email: "elsewhere@example.test" });
    const squatter = await createUser({ email: DEMO.email, name: "Squatter" });

    const summary = await reset();
    expect(summary).toMatchObject({ emailFreed: 1, credentialsRestored: 1 });
    await expect(auth.getUser(squatter.uid)).rejects.toThrow();
    expect((await db.collection("users").doc(squatter.uid).get()).exists).toBe(false);
    expect((await auth.getUser(DEMO.uid)).email).toBe(DEMO.email);
  });

  it("recreates a deleted account with the same uid and profile", async () => {
    await createDemo();
    await auth.deleteUser(DEMO.uid);
    await db.collection("users").doc(DEMO.uid).update({ name: "Changed", role: "admin" });

    expect((await reset()).accountRecreated).toBe(1);
    await signIn(DEMO.email, DEMO.password);
    expect((await db.collection("users").doc(DEMO.uid).get()).data()).toMatchObject({
      name: DEMO.name,
      email: DEMO.email,
      role: "user",
    });
  });

  it("deletes demo reviews, old demo orders and gives their stock back, once", async () => {
    const productId = await addProduct({
      stock: 3,
      reviews: [
        { _id: "ana", user: "ana", name: "Ana", rating: 5, comment: "Great" },
        { _id: DEMO.uid, user: DEMO.uid, name: "Demo", rating: 1, comment: "Rude", demo: true },
      ],
      numOfReviews: 1,
      rating: 5,
    });
    await createDemo();
    const now = Date.now();
    const order = (id, ageMs, extra = {}) =>
      db.collection("orders").doc(id).set({
        user: DEMO.uid,
        orderItems: [{ product: productId, quantity: 2 }],
        orderStatus: "Processing",
        createdAt: Timestamp.fromMillis(now - ageMs),
        ...extra,
      });
    await order("old", DAY_MS + 60_000);
    await order("old-delivered", DAY_MS * 2, { orderStatus: "Delivered" });
    await order("fresh", 60_000);
    await db.collection("orders").doc("ana-old").set({
      user: "ana",
      orderItems: [{ product: productId, quantity: 1 }],
      createdAt: Timestamp.fromMillis(now - DAY_MS * 3),
    });

    const first = await reset({ now });
    expect(first).toMatchObject({ reviewsDeleted: 1, ordersDeleted: 2, stockReleased: 2 });

    const product = (await db.collection("products").doc(productId).get()).data();
    expect(product).toMatchObject({ stock: 5, numOfReviews: 1, rating: 5 });
    expect(product.reviews.map((r) => r.user)).toEqual(["ana"]);
    const left = (await db.collection("orders").get()).docs.filter((d) => !d.data().sample).map((d) => d.id).sort();
    expect(left).toEqual(["ana-old", "fresh"]);

    const second = await reset({ now });
    expect(second).toMatchObject({ reviewsDeleted: 0, ordersDeleted: 0, stockReleased: 0 });
    expect((await db.collection("products").doc(productId).get()).data().stock).toBe(5);
  });
});

describe("demo sample data", () => {
  const catalogProduct = (id, extra = {}) =>
    db.collection("products").doc(id).set({
      name: id, brand: "Apple", price: 500, stock: 4, reviews: [], numOfReviews: 0, rating: 0,
      images: [{ url: `/images/rooms/${id}-back.webp` }], createdAt: new Date(), ...extra,
    });

  it("gives the demo a lived-in profile: avatar, address and five sample orders", async () => {
    const { token } = await createDemo();
    await reset();
    const me = await request(app).get("/api/v1/me").set(bearer(token)).expect(200);
    expect(me.body.user.avatar.url).toBe("/images/avatars/demo.webp");
    expect(me.body.user.shippingInfo).toMatchObject({ city: "Makati", country: "Philippines" });

    const res = await request(app).get("/api/v1/orders/me").set(bearer(token)).expect(200);
    expect(res.body.orders.map((o) => o.orderStatus)).toEqual(["Processing", "Shipped", "Delivered", "Delivered", "Delivered"]);
    expect(res.body.orders[2].deliveredAt).toBeTruthy();
    expect(res.body.orders.every((o) => o.totalPrice > 0 && o.orderItems.length > 0)).toBe(true);
  });

  it("keeps sample orders across runs and never moves stock for them", async () => {
    await catalogProduct("apple-iphone-16e");
    await createDemo();
    const now = Date.now();
    await reset({ now });
    const summary = await reset({ now: now + 3 * DAY_MS });
    expect(summary).toMatchObject({ ordersDeleted: 0, stockReleased: 0, sampleOrders: 5 });
    expect((await db.collection("products").doc("apple-iphone-16e").get()).data().stock).toBe(4);
    const ids = (await db.collection("orders").get()).docs.map((d) => d.id).sort();
    expect(ids).toEqual(["sample-demo-1", "sample-demo-2", "sample-demo-3", "sample-demo-4", "sample-demo-5"]);
  });

  it("puts the sample reviews back and removes what visitors wrote, hidden from the public", async () => {
    await catalogProduct("apple-iphone-16e", {
      reviews: [{ _id: "bea", user: "bea", name: "Bea", rating: 4, comment: "Nice", sample: true }],
      numOfReviews: 1, rating: 4,
    });
    const other = await addProduct();
    const { token } = await createDemo();
    await reset();

    // A visitor overwrites the sample review and writes another one.
    await request(app).put("/api/v1/review").set(bearer(token)).send({ productId: "apple-iphone-16e", rating: 1, comment: "Bad" }).expect(200);
    await request(app).put("/api/v1/review").set(bearer(token)).send({ productId: other, rating: 2, comment: "Meh" }).expect(200);

    const mine = await request(app).get("/api/v1/me/reviews").set(bearer(token)).expect(200);
    expect(mine.body.reviews).toHaveLength(2);
    expect(mine.body.reviews.every((r) => r.hidden)).toBe(true);

    expect((await reset()).reviewsDeleted).toBe(2);
    const se = (await db.collection("products").doc("apple-iphone-16e").get()).data();
    expect(se.reviews.map((r) => [r.user, r.rating])).toEqual([["bea", 4], [DEMO.uid, 3]]);
    expect(se).toMatchObject({ numOfReviews: 1, rating: 4 });
    expect((await db.collection("products").doc(other).get()).data().reviews).toEqual([]);

    const pub = await request(app).get("/api/v1/product/apple-iphone-16e").expect(200);
    expect(pub.body.product.reviews.map((r) => r.user)).toEqual(["bea"]);
    expect((await reset()).reviewsDeleted).toBe(0);
  });

  it("refuses a default-address change for the demo, allows it for others", async () => {
    const { token } = await createDemo();
    const address = { address: "1 Main St", city: "Pasig", postalCode: "1600", phoneNo: "0917", country: "Philippines" };
    await request(app).put("/api/v1/me/shipping").set(bearer(token)).send({ shippingInfo: address }).expect(403);

    const ana = await createUser({ email: "ana@example.test" });
    await request(app).put("/api/v1/me/shipping").set(bearer(ana.token)).send({ shippingInfo: { city: "Pasig" } }).expect(400);
    const res = await request(app).put("/api/v1/me/shipping").set(bearer(ana.token)).send({ shippingInfo: address }).expect(200);
    expect(res.body.user.shippingInfo).toEqual(address);
  });
});
