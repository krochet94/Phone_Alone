import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { errorMessage } from "../lib/api";

vi.mock("firebase/auth", () => ({ signOut: vi.fn(() => Promise.resolve()) }));

// Run the request through the real interceptor chain without a network call.
const send = (config = {}) =>
  axios.get("/api/v1/products", {
    ...config,
    adapter: async (finalConfig) => ({ data: finalConfig, status: 200, headers: {}, config: finalConfig }),
  });

beforeEach(() => {
  auth.currentUser = null;
  signOut.mockClear();
});

describe("axios auth interceptor", () => {
  it("sends the Firebase ID token when signed in", async () => {
    auth.currentUser = { getIdToken: () => Promise.resolve("token-123") };
    const { data } = await send();
    expect(data.headers.Authorization).toBe("Bearer token-123");
  });

  it("still sends the request, signed out, when the saved session cannot refresh", async () => {
    auth.currentUser = { getIdToken: () => Promise.reject(new Error("auth/user-token-expired")) };
    const { data } = await send();
    expect(data.headers.Authorization).toBeUndefined();
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("turns FormData into JSON for the API", async () => {
    const form = new FormData();
    form.append("name", "Galaxy");
    form.append("tag", "a");
    form.append("tag", "b");
    const { data } = await axios.post("/x", form, {
      adapter: async (c) => ({ data: c, status: 200, headers: {}, config: c }),
    });
    expect(JSON.parse(data.data)).toEqual({ name: "Galaxy", tag: ["a", "b"] });
  });
});

describe("errorMessage", () => {
  it("prefers the API message, then Firebase codes, then the status", () => {
    expect(errorMessage({ response: { data: { message: "Out of stock" }, status: 400 } })).toBe("Out of stock");
    expect(errorMessage({ code: "auth/invalid-credential" })).toBe("Invalid email or password");
    expect(errorMessage({ response: { status: 502 } })).toBe("Request failed (502)");
    expect(errorMessage(undefined)).toBe("Something went wrong");
  });
});
