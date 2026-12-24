import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { shouldDisableBilling, handleBudgetMessage } from "../src/killSwitch.js";

describe("cost guards", () => {
  it("lets the CDN cache the public catalog but not private routes", async () => {
    const app = createApp();
    const brands = await request(app).get("/api/v1/brands").expect(200);
    expect(brands.headers["cache-control"]).toBe("public, max-age=0, s-maxage=3600");

    const me = await request(app).get("/api/v1/me").expect(401);
    expect(me.headers["cache-control"] || "").not.toMatch(/public/);
  });

  it("rate limits each visitor by the address Hosting forwards", async () => {
    const app = createApp({ limits: { api: 2 } });
    const from = (ip) => request(app).get("/api/v1/brands").set("fastly-client-ip", ip);

    await from("203.0.113.5").expect(200);
    await from("203.0.113.5").expect(200);
    const blocked = await from("203.0.113.5").expect(429);
    expect(blocked.body).toEqual({ success: false, message: "Too many requests. Try again in a few minutes." });

    await from("198.51.100.7").expect(200);
  });

  it("applies the tighter limit to sign-up", async () => {
    const app = createApp({ limits: { sensitive: 1 } });
    const signUp = () => request(app).post("/api/v1/register").set("fastly-client-ip", "203.0.113.9").send({});
    await signUp().expect(400);
    await signUp().expect(429);
  });
});

describe("billing kill switch", () => {
  it("trips only at or above the cap", () => {
    expect(shouldDisableBilling({ costAmount: 9.99 }, 10)).toBe(false);
    expect(shouldDisableBilling({ costAmount: 10 }, 10)).toBe(true);
    expect(shouldDisableBilling({}, 10)).toBe(false);
    expect(shouldDisableBilling(undefined, 10)).toBe(false);
  });

  it("disables billing when the cap is reached, and only then", async () => {
    const disable = vi.fn().mockResolvedValue({ changed: true });
    const log = { info: vi.fn(), warn: vi.fn() };

    await handleBudgetMessage({ costAmount: 3, currencyCode: "USD" }, { projectId: "p", capUsd: 10, disable, log });
    expect(disable).not.toHaveBeenCalled();

    const result = await handleBudgetMessage({ costAmount: 12, currencyCode: "USD" }, { projectId: "p", capUsd: 10, disable, log });
    expect(disable).toHaveBeenCalledWith("p");
    expect(result).toEqual({ disabled: true });
  });
});
