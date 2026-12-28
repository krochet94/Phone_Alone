import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { Route } from "react-router";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import AdminLayout from "../components/admin/AdminLayout";
import UsersList from "../components/admin/UsersList";
import { filterUsers, roleBadge } from "../components/admin/userTable";
import { axeViolations, renderWithProviders } from "./utils";

const users = [
  { _id: "u1", name: "Zoe Admin", email: "zoe@x.test", role: "admin", createdAt: "2026-11-01T00:00:00Z" },
  { _id: "u2", name: "Ana Shopper", email: "ana@x.test", role: "user", createdAt: "2026-12-01T00:00:00Z", avatar: { url: "/a.webp" } },
  { _id: "demo-local", name: "Demo", email: "demo@phonealone.test", role: "user", demo: true, createdAt: "2026-10-01T00:00:00Z" },
];
const admin = { auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin" } } };

describe("user rules", () => {
  it("filters by role, searches and sorts", () => {
    const ids = (list) => list.map((u) => u._id);
    expect(ids(filterUsers(users))).toEqual(["u2", "u1", "demo-local"]);
    expect(ids(filterUsers(users, { sort: "name" }))).toEqual(["u2", "demo-local", "u1"]);
    expect(ids(filterUsers(users, { role: "admin" }))).toEqual(["u1"]);
    expect(ids(filterUsers(users, { role: "user", query: "phonealone" }))).toEqual(["demo-local"]);
    expect(roleBadge(users[0])).toEqual({ label: "Admin", tone: "admin" });
    expect(roleBadge(users[2]).label).toBe("Demo shopper");
    expect(roleBadge({ role: "admin", demoAdmin: true }).label).toBe("Demo admin");
  });
});

describe("All Users page", () => {
  beforeEach(() => {
    vi.spyOn(axios, "get").mockImplementation(async (url) => {
      if (url.includes("/admin/users")) return { data: { users } };
      if (url.includes("/admin/orders")) return { data: { orders: [], totalAmount: 0 } };
      return { data: { products: [] } };
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("shows avatars, role chips and join dates, and searches", async () => {
    const { container } = renderWithProviders(null, {
      route: "/admin/users",
      routes: (
        <Route element={<AdminLayout />}>
          <Route path="/admin/users" element={<UsersList />} />
        </Route>
      ),
      state: admin,
    });
    const table = await screen.findByRole("table", { name: "All users" });
    const row = within(table).getByRole("row", { name: /Ana Shopper/ });
    expect(row.querySelector("img")).toHaveAttribute("src", "/a.webp");
    expect(within(row).getByText("Shopper")).toHaveClass("role-chip");
    expect(within(row).getByText("Dec 1, 2026")).toBeInTheDocument();
    expect(within(table).getByRole("row", { name: /Zoe Admin/ })).toHaveTextContent("Admin");
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.type(screen.getByLabelText("Search"), "zoe");
    expect(screen.getByText("Showing 1 of 3 users")).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText("Search"));
    await userEvent.selectOptions(screen.getByLabelText("Role"), "user");
    expect(screen.getByText("Showing 2 of 3 users")).toBeInTheDocument();
  });
});
