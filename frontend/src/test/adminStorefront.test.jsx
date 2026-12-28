import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { Route } from "react-router";
import axios from "axios";
import CustomerRoute from "../components/route/CustomerRoute";
import AdminProductBox from "../components/product/AdminProductBox";
import WishlistToggle from "../features/wishlist/WishlistToggle";
import { adminLanding } from "../lib/roles";
import { axeViolations, phone, renderWithProviders } from "./utils";

const admin = { auth: { loading: false, isAuthenticated: true, user: { _id: "a1", name: "Ada", role: "admin" } } };
const shopper = { auth: { loading: false, isAuthenticated: true, user: { _id: "u1", name: "Sam", role: "user" } } };

const routes = (
  <>
    <Route element={<CustomerRoute />}>
      <Route path="/cart" element={<p>Cart page</p>} />
      <Route path="/order/:id" element={<p>Order page</p>} />
    </Route>
    <Route path="/dashboard" element={<p>Dashboard page</p>} />
    <Route path="/admin/order/:id" element={<p>Admin order page</p>} />
  </>
);

describe("Admin view-only storefront", () => {
  it("sends admins from shopper pages to the admin side", () => {
    renderWithProviders(null, { state: admin, route: "/cart", routes });
    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
  });

  it("opens an order link in the admin order view", () => {
    renderWithProviders(null, { state: admin, route: "/order/o1", routes });
    expect(screen.getByTestId("location")).toHaveTextContent("/admin/order/o1");
  });

  it("lets shoppers through", () => {
    renderWithProviders(null, { state: shopper, route: "/cart", routes });
    expect(screen.getByText("Cart page")).toBeInTheDocument();
  });

  it("lands admins on the dashboard but keeps admin deep links", () => {
    expect(adminLanding("/")).toBe("/dashboard");
    expect(adminLanding("/shipping")).toBe("/dashboard");
    expect(adminLanding("/admin/orders")).toBe("/admin/orders");
  });

  it("shows no wishlist heart to admins", () => {
    const get = vi.spyOn(axios, "get");
    renderWithProviders(<WishlistToggle product={phone()} />, { state: admin });
    expect(screen.queryByRole("button", { name: /save/i })).not.toBeInTheDocument();
    expect(get).not.toHaveBeenCalled();
  });

  it("replaces the buy box with manage links, without cart or wishlist", async () => {
    const { container } = renderWithProviders(<AdminProductBox product={phone()} />, { state: admin });
    expect(screen.getByRole("link", { name: "Manage product" })).toHaveAttribute("href", "/admin/product/p1");
    expect(screen.queryByRole("button", { name: /add to cart/i })).not.toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});
