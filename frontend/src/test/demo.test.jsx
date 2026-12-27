import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router";
import { sendPasswordResetEmail } from "firebase/auth";
import { toast } from "sonner";
import axios from "axios";
import Profile from "../components/user/Profile";
import ForgotPassword from "../components/user/ForgotPassword";
import NotForDemo from "../components/user/DemoNotice";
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

const user = (overrides = {}) => ({
  _id: "u1",
  name: "Demo Customer",
  email: "demo@phonealone.test",
  role: "user",
  avatar: { url: "/images/default-user_1.jpg" },
  createdAt: "2026-12-25T00:00:00.000Z",
  ...overrides,
});
const signedIn = (u) => ({ auth: { isAuthenticated: true, loading: false, user: u } });

beforeEach(() => {
  vi.spyOn(axios, "get").mockResolvedValue({ data: { orders: [], reviews: [] } });
  sendPasswordResetEmail.mockReset();
  toast.error.mockReset();
});

describe("demo account", () => {
  it("hides profile and password changes and shows the note", async () => {
    const { container } = renderWithProviders(<Profile />, { state: signedIn(user({ demo: true })) });
    expect(screen.getByText("Demo account: profile changes are off")).toHaveAttribute("role", "status");
    expect(screen.queryByRole("link", { name: "Edit profile" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Change password" })).toBeNull();
    expect(await axeViolations(container)).toEqual([]);
  });

  it("keeps both links for a normal customer", () => {
    renderWithProviders(<Profile />, { state: signedIn(user({ email: "ana@example.test" })) });
    expect(screen.getByRole("link", { name: "Edit profile" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Change password" })).toBeInTheDocument();
    expect(screen.queryByText("Demo account: profile changes are off")).toBeNull();
  });

  it("blocks the update pages when opened directly", async () => {
    const routes = (
      <Route path="/me/update" element={<NotForDemo><h1>Update Profile</h1></NotForDemo>} />
    );
    const { container } = renderWithProviders(null, {
      state: signedIn(user({ demo: true })),
      route: "/me/update",
      routes,
    });
    expect(screen.queryByRole("heading", { name: "Update Profile" })).toBeNull();
    expect(screen.getByText("Demo account: profile changes are off")).toHaveAttribute("role", "status");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("refuses a password reset email for the demo address", async () => {
    renderWithProviders(<ForgotPassword />);
    await userEvent.type(screen.getByLabelText("Enter Email"), "Demo@PhoneAlone.test");
    await userEvent.click(screen.getByRole("button", { name: "Send Email" }));
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
    expect(toast.error).toHaveBeenCalledWith("Demo account: profile changes are off");
  });
});
