import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// No Firebase SDK in unit tests: components only need `auth.currentUser`.
vi.mock("../lib/firebase", () => ({ auth: { currentUser: null } }));

afterEach(() => {
  cleanup();
  localStorage.clear();
});
