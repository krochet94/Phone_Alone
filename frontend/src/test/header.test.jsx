import React from "react";
import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Header from "../components/layouts/Header";
import { axeViolations, renderWithProviders } from "./utils";

const cart = (count) => ({
  cartItems: Array.from({ length: count }, (_, i) => ({ product: `p${i}`, quantity: 1 })),
  shippingInfo: {},
});

describe("Header", () => {
  it("announces the cart count and offers login to visitors", () => {
    renderWithProviders(<Header />, { state: { cart: cart(2), auth: { loading: false } } });
    expect(screen.getByRole("link", { name: "Cart, 2 items" })).toHaveAttribute("href", "/cart");
    expect(screen.getByRole("link", { name: "Log in" })).toHaveAttribute("href", "/login");
  });

  it("shows the account menu for signed-in users", async () => {
    renderWithProviders(<Header />, {
      state: { cart: cart(1), auth: { loading: false, isAuthenticated: true, user: { name: "Ana", role: "admin" } } },
    });
    expect(screen.getByRole("link", { name: "Cart, 1 item" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /ana/i }));
    expect(await screen.findByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/dashboard");
    expect(screen.getByRole("link", { name: "Orders" })).toHaveAttribute("href", "/orders/me");
  });

  it("searches by keyword and goes home on an empty search", async () => {
    renderWithProviders(<Header />, { state: { cart: cart(0), auth: { loading: false } } });
    const box = screen.getByRole("searchbox", { name: "Search phones" });

    await userEvent.type(box, "galaxy s21{Enter}");
    expect(screen.getByTestId("location")).toHaveTextContent("/search/galaxy%20s21");

    await userEvent.clear(box);
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(screen.getByTestId("location")).toHaveTextContent(/^\/$/);
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWithProviders(<Header />, { state: { cart: cart(0), auth: { loading: false } } });
    expect(await axeViolations(container)).toEqual([]);
  });
});
