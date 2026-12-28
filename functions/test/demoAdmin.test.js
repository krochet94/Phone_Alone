import { afterEach, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import helpers from "./helpers.js";
import { createApp } from "../src/app.js";
import { runDemoReset } from "../src/demoReset.js";

const { resetEmulators, createUser, signIn, addProduct, fakeStripe, auth, db } = helpers;
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

const PASSWORD = "demo-pass-123";
const ADMIN = { uid: "demo-admin-uid", email: "demo-admin@phonealone.test", name: "Demo Admin" };
const LOCKED = "Demo admin is read-only: changes are off";

let app;
let demoAdmin;
let realAdmin;
let customer;
let productId;
let orderId;

beforeEach(async () => {
  await resetEmulators();
  process.env.DEMO_UID = "demo-uid";
  process.env.DEMO_ADMIN_UID = ADMIN.uid;
  app = createApp({ stripe: fakeStripe() });
  demoAdmin = await createUser({ ...ADMIN, password: PASSWORD, role: "admin" });
  realAdmin = await createUser({ email: "boss@example.test", role: "admin" });
  customer = await createUser({ email: "ana.real@example.test", name: "Ana" });
  productId = await addProduct({ reviews: [{ user: customer.uid, name: "Ana", rating: 4, comment: "ok" }], numOfReviews: 1, rating: 4 });
  const order = await db.collection("orders").add({
    user: customer.uid, userName: "Ana", userEmail: "ana.real@example.test",
    orderItems: [], totalPrice: 10, orderStatus: "Processing", createdAt: new Date(),
    shippingInfo: { address: "12 Real Street", city: "Cebu", postalCode: "6000", country: "Philippines", phoneNo: "0917" },
  });
  orderId = order.id;
});

afterEach(() => {
  delete process.env.DEMO_UID;
  delete process.env.DEMO_ADMIN_UID;
});

describe("read-only demo admin", () => {
  // Every route that changes data. The lock sits in `authenticate`, so each of
  // these must answer 403 before reaching its handler.
  const writes = () => [
    ["post", "/api/v1/admin/product/new", { name: "X" }],
    ["put", `/api/v1/admin/product/${productId}`, { name: "X" }],
    ["delete", `/api/v1/admin/product/${productId}`],
    ["delete", `/api/v1/reviews?productId=${productId}&id=${customer.uid}`],
    ["put", `/api/v1/admin/order/${orderId}`, { status: "Shipped" }],
    ["delete", `/api/v1/admin/order/${orderId}`],
    ["put", `/api/v1/admin/user/${customer.uid}`, { name: "X", email: "x@example.test", role: "admin" }],
    ["delete", `/api/v1/admin/user/${customer.uid}`],
    ["put", "/api/v1/review", { productId, rating: 5, comment: "hi" }],
    ["put", "/api/v1/me/update", { name: "X", email: "x@example.test" }],
    ["put", "/api/v1/me/shipping", { shippingInfo: {} }],
    ["post", "/api/v1/order/new", {}],
    ["post", "/api/v1/payment/process", {}],
  ];

  it("refuses every write route with 403 and changes nothing", async () => {
    for (const [method, url, body] of writes()) {
      const res = await request(app)[method](url).set(bearer(demoAdmin.token)).send(body || {});
      expect([url, res.status, res.body.message]).toEqual([url, 403, LOCKED]);
    }
    expect((await db.collection("products").doc(productId).get()).data().numOfReviews).toBe(1);
    expect((await db.collection("orders").doc(orderId).get()).data().orderStatus).toBe("Processing");
    expect((await db.collection("users").doc(customer.uid).get()).data().role).toBe("user");
  });

  it("opens every admin read route and flags the account", async () => {
    const me = await request(app).get("/api/v1/me").set(bearer(demoAdmin.token)).expect(200);
    expect(me.body.user).toMatchObject({ role: "admin", demoAdmin: true });
    for (const url of ["/api/v1/admin/products", "/api/v1/admin/orders", "/api/v1/admin/users", `/api/v1/admin/user/${customer.uid}`, `/api/v1/order/${orderId}`, `/api/v1/reviews?id=${productId}`, "/api/v1/admin/reviews"]) {
      const res = await request(app).get(url).set(bearer(demoAdmin.token));
      expect([url, res.status]).toEqual([url, 200]);
    }
  });

  it("masks real people's emails and addresses, but not for a real admin", async () => {
    const users = await request(app).get("/api/v1/admin/users").set(bearer(demoAdmin.token)).expect(200);
    const ana = users.body.users.find((u) => u._id === customer.uid);
    expect(ana.email).toBe("a***@example.test");
    const self = users.body.users.find((u) => u._id === ADMIN.uid);
    expect(self.email).toBe(ADMIN.email);

    const order = await request(app).get(`/api/v1/order/${orderId}`).set(bearer(demoAdmin.token)).expect(200);
    expect(order.body.order.shippingInfo).toMatchObject({ city: "Cebu", address: "Hidden in the demo", phoneNo: "Hidden in the demo" });
    expect(order.body.order.user.email).toBe("a***@example.test");

    const list = await request(app).get("/api/v1/admin/orders").set(bearer(demoAdmin.token)).expect(200);
    expect(JSON.stringify(list.body)).not.toContain("12 Real Street");

    const real = await request(app).get(`/api/v1/order/${orderId}`).set(bearer(realAdmin.token)).expect(200);
    expect(real.body.order.shippingInfo.address).toBe("12 Real Street");
  });

  it("cannot be edited or deleted by a real admin, and its email cannot be registered", async () => {
    await request(app).put(`/api/v1/admin/user/${ADMIN.uid}`).set(bearer(realAdmin.token))
      .send({ name: "X", email: "x@example.test", role: "user" }).expect(403);
    await request(app).delete(`/api/v1/admin/user/${ADMIN.uid}`).set(bearer(realAdmin.token)).expect(403);
    await request(app).post("/api/v1/register")
      .send({ name: "Y", email: "Demo-Admin@PhoneAlone.test", password: "secret123" }).expect(400);
  });

  it("is restored by the hourly reset: password, admin role and avatar", async () => {
    await auth.updateUser(ADMIN.uid, { password: "changed-by-visitor" });
    await db.collection("users").doc(ADMIN.uid).update({ role: "user" });
    const summary = await runDemoReset({ auth, db, password: PASSWORD });
    expect(summary.adminRestored).toBe(1);
    await signIn(ADMIN.email, PASSWORD);
    const profile = (await db.collection("users").doc(ADMIN.uid).get()).data();
    expect(profile).toMatchObject({ role: "admin", avatar: { url: "/images/avatars/admin.webp" } });
  });

  it("is recreated with the same uid when deleted", async () => {
    await auth.deleteUser(ADMIN.uid);
    const summary = await runDemoReset({ auth, db, password: PASSWORD });
    expect(summary.adminRecreated).toBe(1);
    expect((await auth.getUser(ADMIN.uid)).email).toBe(ADMIN.email);
  });
});
