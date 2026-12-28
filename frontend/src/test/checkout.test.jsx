import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConfirmOrder from "../components/cart/ConfirmOrder";
import OrderSuccess from "../components/cart/OrderSuccess";
import { orderPrices } from "../lib/orderPrices";
import { axeViolations, renderWithProviders } from "./utils";

const line = (price, quantity, extra = {}) => ({ product: `p${price}`, name: `Phone ${price}`, image: "/x.webp", price, quantity, stock: 9, ...extra });

describe("order price preview", () => {
  it("charges shipping up to $200, then ships free, and rounds tax to cents", () => {
    expect(orderPrices([line(200, 1)])).toEqual({ itemsPrice: 200, shippingPrice: 25, taxPrice: 10, totalPrice: 235 });
    expect(orderPrices([line(200.01, 1)])).toEqual({ itemsPrice: 200.01, shippingPrice: 0, taxPrice: 10, totalPrice: 210.01 });
    expect(orderPrices([line(19.99, 3)]).taxPrice).toBe(3);
    expect(orderPrices([])).toEqual({ itemsPrice: 0, shippingPrice: 25, taxPrice: 0, totalPrice: 25 });
  });
});

describe("Confirm order", () => {
  afterEach(() => sessionStorage.clear());
  const shippingInfo = { address: "27 Mabini Street", city: "Makati", postalCode: "1210", phoneNo: "0917", country: "Philippines" };

  it("shows shipping, items and totals, then hands the totals to Payment", async () => {
    const { container } = renderWithProviders(<ConfirmOrder />, {
      route: "/order/confirm",
      state: {
        auth: { isAuthenticated: true, loading: false, user: { name: "Demo Shopper" } },
        cart: { cartItems: [line(1299, 2, { name: "Galaxy S25" })], shippingInfo },
      },
    });
    expect(screen.getByText("Demo Shopper")).toBeInTheDocument();
    expect(screen.getByText(/27 Mabini Street, Makati/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Galaxy S25" })).toHaveAttribute("href", "/product/p1299");
    expect(screen.getAllByText("$2,598.00")).toHaveLength(2); // line total and subtotal
    const summary = container.querySelector("#order_summary");
    expect(summary).toHaveTextContent("Subtotal: $2,598.00");
    expect(summary).toHaveTextContent("Shipping: $0.00");
    expect(summary).toHaveTextContent("Tax: $129.90");
    expect(summary).toHaveTextContent("Total: $2,727.90");
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "Proceed to Payment" }));
    expect(JSON.parse(sessionStorage.getItem("orderInfo"))).toEqual({ itemsPrice: "2598.00", shippingPrice: 0, taxPrice: 129.9, totalPrice: 2727.9 });
    expect(screen.getByTestId("location")).toHaveTextContent("/payment");
  });
});

describe("Order success", () => {
  it("links to the shopper's orders", async () => {
    const { container } = renderWithProviders(<OrderSuccess />, { route: "/success" });
    expect(screen.getByRole("heading", { name: /placed successfully/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Go to Orders" })).toHaveAttribute("href", "/orders/me");
    expect(await axeViolations(container)).toEqual([]);
  });
});
