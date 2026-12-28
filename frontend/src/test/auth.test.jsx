import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router";
import axios from "axios";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "sonner";
import Login from "../components/user/Login";
import ProtectedRoute from "../components/route/ProtectedRoute";
import AdminRoute from "../components/route/AdminRoute";
import { axeViolations, renderWithProviders } from "./utils";

vi.mock("firebase/auth", () => ({
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  reauthenticateWithCredential: vi.fn(),
  updatePassword: vi.fn(),
  EmailAuthProvider: { credential: vi.fn() },
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const loginRoutes = (
  <>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<h1>Catalog</h1>} />
    <Route path="/shipping" element={<h1>Shipping</h1>} />
  </>
);

const fillAndSubmit = async (email, password) => {
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.click(screen.getByRole("button", { name: /log ?in/i }));
};

beforeEach(() => {
  signInWithEmailAndPassword.mockReset();
  toast.error.mockReset();
});

describe("Login", () => {
  it("signs in with Firebase, loads the profile and goes home", async () => {
    signInWithEmailAndPassword.mockResolvedValue({});
    vi.spyOn(axios, "get").mockResolvedValue({ data: { user: { name: "Ana", role: "user" } } });
    const { store } = renderWithProviders(null, { route: "/login", routes: loginRoutes });

    await fillAndSubmit("ana@example.test", "secret123");

    expect(await screen.findByRole("heading", { name: "Catalog" })).toBeInTheDocument();
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(expect.anything(), "ana@example.test", "secret123");
    expect(axios.get).toHaveBeenCalledWith("/api/v1/me");
    expect(store.getState().auth).toMatchObject({ isAuthenticated: true, user: { name: "Ana" } });
  });

  it("returns to the page in ?redirect= after signing in", async () => {
    signInWithEmailAndPassword.mockResolvedValue({});
    vi.spyOn(axios, "get").mockResolvedValue({ data: { user: { name: "Ana", role: "user" } } });
    renderWithProviders(null, { route: "/login?redirect=shipping", routes: loginRoutes });

    await fillAndSubmit("ana@example.test", "secret123");
    expect(await screen.findByRole("heading", { name: "Shipping" })).toBeInTheDocument();
  });

  it("shows a friendly message for bad credentials", async () => {
    signInWithEmailAndPassword.mockRejectedValue(Object.assign(new Error("x"), { code: "auth/invalid-credential" }));
    const { store } = renderWithProviders(null, { route: "/login", routes: loginRoutes });

    await fillAndSubmit("ana@example.test", "wrong-password");

    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Invalid email or password"));
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWithProviders(<Login />, { route: "/login" });
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("route guards", () => {
  const guarded = (
    <>
      <Route path="/login" element={<h1>Login page</h1>} />
      <Route path="/" element={<h1>Home page</h1>} />
      <Route element={<ProtectedRoute />}>
        <Route path="/me" element={<h1>Profile page</h1>} />
        <Route element={<AdminRoute />}>
          <Route path="/dashboard" element={<h1>Dashboard page</h1>} />
        </Route>
      </Route>
    </>
  );
  const as = (auth, route) => renderWithProviders(null, { state: { auth }, route, routes: guarded });

  it("sends signed-out visitors to the login page", () => {
    as({ loading: false, isAuthenticated: false }, "/me");
    expect(screen.getByRole("heading", { name: "Login page" })).toBeInTheDocument();
  });

  it("lets signed-in users through", () => {
    as({ loading: false, isAuthenticated: true, user: { role: "user" } }, "/me");
    expect(screen.getByRole("heading", { name: "Profile page" })).toBeInTheDocument();
  });

  it("keeps non-admins out of the admin pages", () => {
    as({ loading: false, isAuthenticated: true, user: { role: "user" } }, "/dashboard");
    expect(screen.queryByRole("heading", { name: "Dashboard page" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Home page" })).toBeInTheDocument();
  });

  it("lets admins into the admin pages", () => {
    as({ loading: false, isAuthenticated: true, user: { role: "admin" } }, "/dashboard");
    expect(screen.getByRole("heading", { name: "Dashboard page" })).toBeInTheDocument();
  });

  it("renders nothing while the session is still loading", () => {
    as({ loading: true, isAuthenticated: false }, "/me");
    expect(screen.queryByRole("heading")).not.toBeInTheDocument();
  });
});

describe("safeRedirect", () => {
  it("keeps same-site paths and rejects other hosts", async () => {
    const { safeRedirect } = await import("../lib/redirect");
    expect(safeRedirect("")).toBe("/");
    expect(safeRedirect("?redirect=shipping")).toBe("/shipping");
    expect(safeRedirect("?redirect=/shipping")).toBe("/shipping");
    expect(safeRedirect("?redirect=//evil.example")).toBe("/");
  });
});
