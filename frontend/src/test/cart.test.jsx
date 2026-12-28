import React from "react";
import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Cart from "../components/cart/Cart";
import PaymentsDisabled from "../components/cart/PaymentsDisabled";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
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

  it("removes an item only after confirming in the store's own dialog", async () => {
    const native = vi.spyOn(window, "confirm");
    renderWithProviders(<Cart />, withItems([item(), item({ product: "p2", name: "iPhone SE" })]));

    await userEvent.click(screen.getByRole("button", { name: "Remove iPhone SE from cart" }));
    const dialog = await screen.findByRole("dialog", { name: "Remove from cart?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("iPhone SE")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Remove iPhone SE from cart" }));
    await userEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Remove" }));

    expect(await screen.findByRole("heading", { name: /your cart \(1 item\)/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "iPhone SE" })).not.toBeInTheDocument();
    expect(native).not.toHaveBeenCalled();
  });

  it("sends signed-out shoppers to log in, then shipping", async () => {
    renderWithProviders(<Cart />, withItems([item()]));
    await userEvent.click(screen.getByRole("button", { name: "Check out" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/login");
  });

  it("sends signed-in shoppers straight to shipping", async () => {
    renderWithProviders(<Cart />, {
      state: { cart: { cartItems: [item()], shippingInfo: {} }, auth: { isAuthenticated: true, loading: false, user: { _id: "u1" } } },
      route: "/cart",
    });
    await userEvent.click(screen.getByRole("button", { name: "Check out" }));
    expect(screen.getByTestId("location")).toHaveTextContent("/shipping");
  });

  it("drops phones that left the catalog and refreshes the rest", async () => {
    vi.spyOn(axios, "get").mockImplementation((url) =>
      url.endsWith("/gone")
        ? Promise.reject({ response: { status: 404 } })
        : Promise.resolve({ data: { product: phone({ price: 799, stock: 2 }) } })
    );
    const { store } = renderWithProviders(
      <Cart />,
      withItems([item({ quantity: 4 }), item({ product: "gone", name: "Infinix Hot 11s" })])
    );

    expect(await screen.findByRole("heading", { name: /your cart \(1 item\)/i })).toBeInTheDocument();
    const [kept] = store.getState().cart.cartItems;
    expect(kept).toMatchObject({ product: "p1", price: 799, quantity: 2 });
  });

  it("has no detectable accessibility violations", async () => {
    const { container } = renderWithProviders(<Cart />, withItems([item()]));
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("Cart row on phones (QA F-003)", () => {
  // jsdom has no layout, so pin the contract between the markup and the phone grid:
  // every direct child of a cart row has its own named area, and "+" can't land
  // under the remove button again.
  it("places each part of a row in its own grid area", () => {
    renderWithProviders(<Cart />, { state: { cart: { cartItems: [item()], shippingInfo: {} } }, route: "/cart" });
    const row = screen.getByRole("listitem");
    const parts = [...row.children].map((el) => el.id ? `#${el.id}` : `.${el.classList[0]}`);
    expect(parts).toEqual([".cart-item-image", ".cart-item-info", ".stockCounter", "#delete_cart_item"]);

    // Vitest stubs CSS imports, so read the cart stylesheet itself.
    const themeCss = readFileSync(
      ["src/styles/cart.css", "frontend/src/styles/cart.css"].map((p) => resolve(process.cwd(), p)).find((p) => existsSync(p)),
      "utf8"
    );
    const phone = themeCss.slice(themeCss.search(/@media \(max-width: 575\.98px\) \{\s*\.cart-item \{/));
    expect(phone).toMatch(/"image info info"\s*"image qty remove"/);
    const areas = { ".cart-item-image": "image", ".cart-item-info": "info", ".stockCounter": "qty", "#delete_cart_item": "remove" };
    for (const [selector, area] of Object.entries(areas)) {
      const escaped = selector.replace(".", "\\.");
      expect(phone).toMatch(new RegExp(`\\.cart-item > ${escaped} \\{[^}]*grid-area: ${area};`));
    }
  });
});

describe("Payments not configured (QA F-005)", () => {
  it("keeps the step bar so the shopper can go back to Confirm order", async () => {
    const { container } = renderWithProviders(<PaymentsDisabled />, { route: "/payment" });
    expect(screen.getByRole("heading", { name: "Payment is switched off here" })).toBeInTheDocument();
    expect(screen.queryByText(/VITE_|STRIPE_/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to cart" })).toHaveAttribute("href", "/cart");
    const steps = screen.getByRole("navigation", { name: "Checkout progress" });
    expect(within(steps).getByRole("link", { name: "Confirm order" })).toHaveAttribute("href", "/order/confirm");
    expect(within(steps).getByRole("link", { name: "Shipping" })).toHaveAttribute("href", "/shipping");
    expect(within(steps).getByText("Payment")).toHaveAttribute("aria-current", "step");
    expect(await axeViolations(container)).toEqual([]);
  });
});
