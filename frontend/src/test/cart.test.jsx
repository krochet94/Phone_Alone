import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Cart from "../components/cart/Cart";
import { cartReducer } from "../reducers/cartReducers";
import { ADD_TO_CART, CLEAR_CART, REMOVE_ITEM_CART } from "../constants/cartConstants";
import { axeViolations, phone, renderWithProviders } from "./utils";

const item = (overrides = {}) => ({
  product: "p1",
  name: "Galaxy S21",
  price: 899,
  image: "/images/galaxy.png",
  stock: 5,
  quantity: 1,
  ...overrides,
});

describe("cartReducer", () => {
  it("adds new items and replaces existing ones instead of duplicating", () => {
    let state = cartReducer(undefined, { type: ADD_TO_CART, payload: item() });
    state = cartReducer(state, { type: ADD_TO_CART, payload: item({ quantity: 3 }) });
    state = cartReducer(state, { type: ADD_TO_CART, payload: item({ product: "p2", name: "iPhone SE" }) });

    expect(state.cartItems).toHaveLength(2);
    expect(state.cartItems[0].quantity).toBe(3);
  });

  it("removes one item, and clears the cart but keeps shipping info", () => {
    const start = { cartItems: [item(), item({ product: "p2" })], shippingInfo: { city: "Manila" } };
    expect(cartReducer(start, { type: REMOVE_ITEM_CART, payload: "p1" }).cartItems).toHaveLength(1);

    const cleared = cartReducer(start, { type: CLEAR_CART });
    expect(cleared.cartItems).toEqual([]);
    expect(cleared.shippingInfo).toEqual({ city: "Manila" });
  });
});

describe("Cart page", () => {
  const withItems = (cartItems) => ({ state: { cart: { cartItems, shippingInfo: {} } }, route: "/cart" });

  it("shows an empty state with a way back to the catalog", () => {
    renderWithProviders(<Cart />, withItems([]));
    expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Shop phones" })).toHaveAttribute("href", "/");
  });

  it("totals the items and updates quantity from the server's product data", async () => {
    vi.spyOn(axios, "get").mockResolvedValue({ data: { product: phone() } });
    const { store } = renderWithProviders(<Cart />, withItems([item()]));

    const summary = screen.getByRole("region", { name: "Order summary" });
    expect(within(summary).getByText("$899.00")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Increase quantity of Galaxy S21" }));

    expect(await within(summary).findByText("$1,798.00")).toBeInTheDocument();
    expect(axios.get).toHaveBeenCalledWith("/api/v1/product/p1");
    expect(store.getState().cart.cartItems[0].quantity).toBe(2);
    expect(JSON.parse(localStorage.getItem("cartItems"))[0].quantity).toBe(2);
  });

  it("removes an item after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    renderWithProviders(<Cart />, withItems([item(), item({ product: "p2", name: "iPhone SE" })]));

    await userEvent.click(screen.getByRole("button", { name: "Remove iPhone SE from cart" }));

    expect(screen.queryByText("iPhone SE")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /your cart \(1 item\)/i })).toBeInTheDocument();
  });

  it("sends shoppers to log in before shipping", async () => {
    renderWithProviders(<Cart />, withItems([item()]));
    await userEvent.click(screen.getByRole("button", { name: "Check out" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/login");
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWithProviders(<Cart />, withItems([item()]));
    expect(await axeViolations(container)).toEqual([]);
  });
});
