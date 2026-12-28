import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route } from "react-router";
import axios from "axios";
import { signInWithEmailAndPassword } from "firebase/auth";
import { toast } from "sonner";
import Register from "../components/user/Register";
import UpdateProfile from "../components/user/UpdateProfile";
import UpdateUser from "../components/admin/UpdateUser";
import { axeViolations, renderWithProviders } from "./utils";

vi.mock("firebase/auth", () => ({ signInWithEmailAndPassword: vi.fn(), signOut: vi.fn() }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

beforeEach(() => {
  vi.restoreAllMocks();
  signInWithEmailAndPassword.mockReset();
  toast.error.mockReset();
  toast.success.mockReset();
});

describe("Register", () => {
  const routes = (
    <>
      <Route path="/register" element={<Register />} />
      <Route path="/" element={<h1>Catalog</h1>} />
    </>
  );
  const fill = async () => {
    await userEvent.type(screen.getByLabelText("Name"), "Ana Cruz");
    await userEvent.type(screen.getByLabelText("Email"), "ana@example.test");
    await userEvent.type(screen.getByLabelText("Password"), "secret123");
    await userEvent.click(screen.getByRole("button", { name: "REGISTER" }));
  };

  it("creates the account, signs in and goes home", async () => {
    const post = vi.spyOn(axios, "post").mockResolvedValue({ data: { user: { name: "Ana Cruz", role: "user" } } });
    signInWithEmailAndPassword.mockResolvedValue({});
    const { container } = renderWithProviders(null, { route: "/register", routes });
    expect(await axeViolations(container)).toEqual([]);
    await fill();
    expect(await screen.findByRole("heading", { name: "Catalog" })).toBeInTheDocument();
    const sent = post.mock.calls[0][1];
    expect(post.mock.calls[0][0]).toBe("/api/v1/register");
    expect([sent.get("name"), sent.get("email")]).toEqual(["Ana Cruz", "ana@example.test"]);
    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(expect.anything(), "ana@example.test", "secret123");
  });

  it("stays on the form and says why when the API refuses", async () => {
    vi.spyOn(axios, "post").mockRejectedValue({ response: { data: { message: "Email already registered" } } });
    renderWithProviders(null, { route: "/register", routes });
    await fill();
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Email already registered"));
    expect(screen.getByLabelText("Email")).toHaveValue("ana@example.test");
    expect(signInWithEmailAndPassword).not.toHaveBeenCalled();
  });
});

describe("Update Profile", () => {
  const user = { _id: "u1", name: "Ana Cruz", email: "ana@example.test", role: "user", avatar: { url: "/images/a.webp" } };
  const state = { auth: { loading: false, isAuthenticated: true, user } };
  const routes = (
    <>
      <Route path="/me/update" element={<UpdateProfile />} />
      <Route path="/me" element={<h1>Profile</h1>} />
    </>
  );

  it("starts from the profile and saves the new name", async () => {
    const put = vi.spyOn(axios, "put").mockResolvedValue({ data: { success: true } });
    vi.spyOn(axios, "get").mockResolvedValue({ data: { user } });
    const { container } = renderWithProviders(null, { route: "/me/update", routes, state });
    expect(screen.getByLabelText("Name")).toHaveValue("Ana Cruz");
    expect(screen.getByRole("img", { name: "Avatar Preview" })).toHaveAttribute("src", "/images/a.webp");
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.clear(screen.getByLabelText("Name"));
    await userEvent.type(screen.getByLabelText("Name"), "Ana C.");
    await userEvent.click(screen.getByRole("button", { name: "Update" }));
    expect(await screen.findByRole("heading", { name: "Profile" })).toBeInTheDocument();
    expect(put.mock.calls[0][0]).toBe("/api/v1/me/update");
    expect(put.mock.calls[0][1].get("name")).toBe("Ana C.");
  });

  it("keeps the form when the save is refused", async () => {
    vi.spyOn(axios, "put").mockRejectedValue({ response: { data: { message: "Demo profile is locked" } } });
    renderWithProviders(null, { route: "/me/update", routes, state });
    await userEvent.click(screen.getByRole("button", { name: "Update" }));
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("Demo profile is locked"));
    expect(screen.queryByRole("heading", { name: "Profile" })).not.toBeInTheDocument();
  });
});

describe("Admin Update User", () => {
  const target = { _id: "u2", name: "Ben Reyes", email: "ben@example.test", role: "user" };
  const state = { auth: { loading: false, isAuthenticated: true, user: { _id: "a1", name: "Admin", role: "admin" } } };
  const routes = (
    <>
      <Route path="/admin/user/:id" element={<UpdateUser />} />
      <Route path="/admin/users" element={<h1>All Users</h1>} />
    </>
  );

  it("loads the user and saves a new role", async () => {
    vi.spyOn(axios, "get").mockResolvedValue({ data: { user: target } });
    const put = vi.spyOn(axios, "put").mockResolvedValue({ data: { success: true } });
    const { container } = renderWithProviders(null, { route: "/admin/user/u2", routes, state });
    expect(await screen.findByDisplayValue("Ben Reyes")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
    await userEvent.selectOptions(screen.getByLabelText("Role"), "admin");
    await userEvent.click(screen.getByRole("button", { name: "Update" }));
    expect(await screen.findByRole("heading", { name: "All Users" })).toBeInTheDocument();
    expect(put.mock.calls[0][0]).toBe("/api/v1/admin/user/u2");
    expect(put.mock.calls[0][1].get("role")).toBe("admin");
  });

  it("stays put when the save is refused (demo admin)", async () => {
    vi.spyOn(axios, "get").mockResolvedValue({ data: { user: target } });
    vi.spyOn(axios, "put").mockRejectedValue({ response: { data: { message: "The demo admin is read-only" } } });
    renderWithProviders(null, { route: "/admin/user/u2", routes, state });
    await screen.findByDisplayValue("Ben Reyes");
    await userEvent.click(screen.getByRole("button", { name: "Update" }));
    await vi.waitFor(() => expect(toast.error).toHaveBeenCalledWith("The demo admin is read-only"));
    expect(screen.queryByRole("heading", { name: "All Users" })).not.toBeInTheDocument();
  });
});
