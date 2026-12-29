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

