import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { Route } from "react-router";
import AdminLayout from "../components/admin/AdminLayout";
import { NAV_ITEMS, activeIndex, navBadges } from "../components/admin/adminNav";
import { CLAY_ICONS, clayIconUrl } from "../components/admin/ClayIcon";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { axeViolations, phone, renderWithProviders } from "./utils";

const products = [
  phone({ _id: "a", stock: 1, reviews: [{ rating: 1 }, { rating: 5 }] }),
  phone({ _id: "b", stock: 30, reviews: [{ rating: 2 }] }),
];
const orders = [
  { _id: "o1", orderStatus: "Processing" },
  { _id: "o2", orderStatus: "Processing" },
  { _id: "o3", orderStatus: "Delivered" },
];

describe("admin menu helpers", () => {
  it("finds the open page, counting detail pages as their list", () => {
    expect(activeIndex("/dashboard")).toBe(0);
    expect(activeIndex("/admin/products")).toBe(1);
    expect(activeIndex("/admin/product/x")).toBe(1);
    expect(activeIndex("/admin/product")).toBe(1);
    expect(activeIndex("/admin/order/o1")).toBe(2);
    expect(activeIndex("/admin/user/u1")).toBe(3);
    expect(activeIndex("/admin/reviews")).toBe(4);
    expect(activeIndex("/")).toBe(-1);
  });

  it("counts low stock, orders to ship and low-rated reviews", () => {
    expect(navBadges(products, orders)).toEqual({ products: 1, orders: 2, reviews: 2 });
    expect(navBadges()).toEqual({ products: 0, orders: 0, reviews: 0 });
  });
});

describe("AdminLayout", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(axios, "get").mockImplementation(async (url) =>
      url.includes("/admin/orders") ? { data: { orders, totalAmount: 0 } } : { data: { products } }
    );
  });
  afterEach(() => localStorage.clear());

  const renderAt = (route) =>
    renderWithProviders(null, {
      route,
      routes: (
        <Route element={<AdminLayout />}>
          <Route path="/admin/product/:id" element={<h1>Edit page</h1>} />
        </Route>
      ),
      state: { auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin" } } },
    });

  it("marks the open section, shows badges and folds to icons", async () => {
    const { container } = renderAt("/admin/product/a");
    const nav = screen.getByRole("navigation", { name: "Admin" });
    expect(screen.getByRole("link", { name: /^Products/ })).toHaveAttribute("aria-current", "page");
    expect(await screen.findByRole("link", { name: "Orders, 2 to ship" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Products, 1 low on stock" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Reviews, 2 rated 2 stars or less" })).toBeInTheDocument();
    expect(nav.querySelectorAll("a")).toHaveLength(5);

    await userEvent.click(screen.getByRole("button", { name: "Collapse admin menu" }));
    expect(container.querySelector(".admin-shell")).toHaveClass("is-collapsed");
    expect(localStorage.getItem("pa-admin-nav")).toBe("collapsed");
    // Labels stay for screen readers when folded.
    expect(screen.getByRole("link", { name: /^Users/ })).toHaveAttribute("title", "Users");
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "Expand admin menu" }));
    expect(localStorage.getItem("pa-admin-nav")).toBeNull();
  });

  it("shows a decorative Blender clay icon on every menu item", () => {
    renderAt("/admin/product/a");
    for (const item of NAV_ITEMS) {
      const icon = screen.getByRole("link", { name: new RegExp(`^${item.label}`) }).querySelector(".clay-icon");
      expect(icon).toHaveAttribute("aria-hidden", "true");
      expect(icon.style.backgroundImage).toContain(clayIconUrl(item.key));
    }
  });

  it("has a rendered strip for every clay icon", () => {
    for (const name of CLAY_ICONS) {
      // Vitest runs from frontend/.
      const file = resolve("public", `.${clayIconUrl(name)}`);
      expect(existsSync(file), name).toBe(true);
    }
  });

  it("remembers the folded menu", () => {
    localStorage.setItem("pa-admin-nav", "collapsed");
    const { container } = renderAt("/admin/product/a");
    expect(container.querySelector(".admin-shell")).toHaveClass("is-collapsed");
  });
});
