import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import helpers from "./helpers.js";
import { createApp } from "../src/app.js";

const { resetEmulators, createUser } = helpers;
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

let app;
beforeEach(async () => {
  await resetEmulators();
  app = createApp();
});

// Admins browse the store view-only: every shopper route refuses their token.
const SHOPPER_ROUTES = [
  ["post", "/api/v1/payment/process"],
  ["post", "/api/v1/order/new"],
  ["get", "/api/v1/orders/me"],
  ["get", "/api/v1/me/wishlist"],
  ["put", "/api/v1/me/wishlist/any-phone"],
  ["delete", "/api/v1/me/wishlist/any-phone"],
  ["put", "/api/v1/review"],
  ["put", "/api/v1/me/shipping"],
  ["get", "/api/v1/me/reviews"],
];

describe("customer-only routes", () => {
  it("refuse admin tokens on every shopper route", async () => {
    const admin = await createUser({ email: "admin@example.test", role: "admin" });
    for (const [method, path] of SHOPPER_ROUTES) {
      const res = await request(app)[method](path).set(bearer(admin.token)).send({});
      expect(res.status, `${method} ${path}`).toBe(403);
      expect(res.body.message).toMatch(/view-only/);
    }
  });

  it("still serve shoppers, and admins keep their own profile", async () => {
    const shopper = await createUser({ email: "sam@example.test" });
    const admin = await createUser({ email: "ada@example.test", role: "admin" });
    await request(app).get("/api/v1/orders/me").set(bearer(shopper.token)).expect(200);
    await request(app).get("/api/v1/me/wishlist").set(bearer(shopper.token)).expect(200);
    await request(app).get("/api/v1/me").set(bearer(admin.token)).expect(200);
  });
});
