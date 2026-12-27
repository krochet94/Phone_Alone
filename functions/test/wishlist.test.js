import { afterEach, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import helpers from "./helpers.js";
import { createApp } from "../src/app.js";
import { runDemoReset } from "../src/demoReset.js";

const { resetEmulators, createUser, addProduct, auth, db } = helpers;
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

let app;
beforeEach(async () => {
  await resetEmulators();
  app = createApp();
});
afterEach(() => {
  delete process.env.DEMO_UID;
});

describe("product summary", () => {
  it("lists every phone without reviews or descriptions", async () => {
    await addProduct({ reviews: [{ user: "x", rating: 5, comment: "secret" }] });
    await addProduct({ name: "Second" });
    const res = await request(app).get("/api/v1/products/summary").expect(200);
    expect(res.body.products).toHaveLength(2);
    expect(res.body.products[0]).not.toHaveProperty("reviews");
    expect(res.body.products[0]).not.toHaveProperty("description");
    expect(res.body.products[0].specs.memory).toBe(8);
    expect(res.headers["cache-control"]).toContain("max-age");
  });
});

describe("wishlist", () => {
  it("adds, lists and removes saved phones, once each", async () => {
    const { token } = await createUser({ email: "ana@example.test" });
    const id = await addProduct();
    await request(app).put(`/api/v1/me/wishlist/${id}`).set(bearer(token)).expect(200);
    const again = await request(app).put(`/api/v1/me/wishlist/${id}`).set(bearer(token)).expect(200);
    expect(again.body.ids).toEqual([id]);
    expect(again.body.products[0]).toMatchObject({ _id: id, name: "Test Phone" });

    const removed = await request(app).delete(`/api/v1/me/wishlist/${id}`).set(bearer(token)).expect(200);
    expect(removed.body).toMatchObject({ ids: [], products: [] });
  });

  it("needs a login and an existing phone, and skips deleted phones in the list", async () => {
    await request(app).get("/api/v1/me/wishlist").expect(401);
    const { uid, token } = await createUser({ email: "ana@example.test" });
    await request(app).put("/api/v1/me/wishlist/no-such-phone").set(bearer(token)).expect(404);
    await request(app).put("/api/v1/me/wishlist/bad%20id!").set(bearer(token)).expect(400);
    await db.collection("users").doc(uid).update({ wishlist: ["gone"] });
    const res = await request(app).get("/api/v1/me/wishlist").set(bearer(token)).expect(200);
    expect(res.body.products).toEqual([]);
  });

  it("lets the demo customer save phones and the hourly reset restores its sample list", async () => {
    process.env.DEMO_UID = "demo-uid";
    const { token } = await createUser({ uid: "demo-uid", email: "demo@phonealone.test", password: "demo-pass-123" });
    const id = await addProduct();
    await request(app).put(`/api/v1/me/wishlist/${id}`).set(bearer(token)).expect(200);
    await runDemoReset({ auth, db, password: "demo-pass-123" });
    const profile = (await db.collection("users").doc("demo-uid").get()).data();
    expect(profile.wishlist).toEqual(["google-pixel-10-pro", "samsung-galaxy-z-flip7", "nothing-phone-3a"]);
  });
});
