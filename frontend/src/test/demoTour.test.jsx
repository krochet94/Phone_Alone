import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { signInWithEmailAndPassword } from "firebase/auth";
import DemoLogin from "../features/demo/DemoLogin";
import DemoChip from "../features/demo/DemoChip";
import WelcomeTour from "../features/demo/WelcomeTour";
import NotFound from "../components/layouts/NotFound";
import { markTried, resetTried, useMarkTried } from "../lib/tried";
import { axeViolations, renderWithProviders } from "./utils";

vi.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: vi.fn(),
  getAuth: vi.fn(() => ({})),
  connectAuthEmulator: vi.fn(),
  signOut: vi.fn(),
}));

const guest = { auth: { loading: false } };
const demoUser = { auth: { loading: false, isAuthenticated: true, user: { _id: "demo", name: "Demo", demo: true } } };

beforeEach(() => {
  localStorage.clear();
  resetTried();
});
afterEach(() => vi.unstubAllEnvs());

describe("one-click demo login", () => {
  it("stays hidden without a demo password", () => {
    vi.stubEnv("VITE_DEMO_PASSWORD", "");
    renderWithProviders(<DemoLogin />, { state: guest });
    expect(screen.queryByRole("heading", { name: /try a demo/i })).toBeNull();
  });

  it("signs in to the demo shopper in one click", async () => {
    vi.stubEnv("VITE_DEMO_PASSWORD", "demo12345");
    signInWithEmailAndPassword.mockResolvedValue({});
    vi.spyOn(axios, "get").mockResolvedValue({ data: { user: { _id: "demo", demo: true } } });
    const { store, container } = renderWithProviders(<DemoLogin />, { state: guest });
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.click(screen.getByRole("button", { name: /Shopper demo/ }));
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(expect.anything(), "demo@phonealone.test", "demo12345");
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(screen.getByRole("button", { name: /Admin demo/ })).toBeInTheDocument();
  });
});

describe("demo chip and checklist", () => {
  it("shows only to demo accounts and ticks what was tried", async () => {
    markTried("spin");
    markTried("quiz");
    renderWithProviders(<DemoChip />, { state: demoUser });
    const chip = screen.getByRole("button", { name: /Demo/ });
    expect(chip).toHaveTextContent("2/5");
    await userEvent.click(chip);
    await screen.findByText("Things to try");
    const names = screen.getAllByRole("link").map((a) => a.getAttribute("href") + " " + a.textContent);
    expect(names).toContain("/product/google-pixel-9a ✓Turn a phone in 360° (done)");
    expect(names).toContain("/ ○Compare two phones");
  });

  it("keeps the admin's ticks apart from the shopper's (F-009)", async () => {
    markTried("spin");
    const admin = { auth: { loading: false, isAuthenticated: true, user: { _id: "da", role: "admin", demoAdmin: true } } };
    const Marker = () => {
      useMarkTried("admin-dashboard");
      return null;
    };
    renderWithProviders(<><Marker /><DemoChip /></>, { state: admin });
    const chip = screen.getByRole("button", { name: /Demo/ });
    expect(chip).toHaveTextContent("1/5");
    await userEvent.click(chip);
    await screen.findByText("Things to try");
    expect(screen.getByRole("link", { name: /360/ })).not.toHaveTextContent("(done)");
    expect(JSON.parse(localStorage.getItem("triedFeatures"))).toEqual(["spin"]);
  });

  it("is hidden for other shoppers", () => {
    renderWithProviders(<DemoChip />, { state: { auth: { loading: false, user: { _id: "u", name: "Ana" } } } });
    expect(screen.queryByRole("button", { name: /Demo/ })).toBeNull();
  });
});

describe("welcome tour", () => {
  it("walks through the tips once and stays closed", async () => {
    vi.stubEnv("VITE_DEMO_PASSWORD", "demo12345");
    const { container, unmount } = renderWithProviders(<WelcomeTour />, { state: guest });
    expect(screen.getByText("Tip 1 of 4")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
    for (let i = 0; i < 3; i += 1) await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("link", { name: "Try a demo account" })).toHaveAttribute("href", "/login");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText(/Tip/)).toBeNull();
    unmount();
    renderWithProviders(<WelcomeTour />, { state: guest });
    expect(screen.queryByText(/Tip/)).toBeNull();
  });

  it("only appears on the catalog page", () => {
    renderWithProviders(<WelcomeTour />, { state: guest, route: "/cart" });
    expect(screen.queryByText(/Tip/)).toBeNull();
  });
});

describe("404 page", () => {
  it("shows the empty room with ways back", async () => {
    const { container } = renderWithProviders(<NotFound />, { route: "/nope" });
    expect(screen.getByRole("heading", { level: 1, name: "This room is empty" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse phones" })).toHaveAttribute("href", "/");
    expect(await axeViolations(container)).toEqual([]);
  });
});
