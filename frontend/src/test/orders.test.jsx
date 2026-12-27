import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { Route } from "react-router";
import ListOrders from "../components/order/ListOrders";
import OrderDetails from "../components/order/OrderDetails";
import Profile from "../components/user/Profile";
import { axeViolations, renderWithProviders } from "./utils";

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const order = (id, status, extra = {}) => ({
  _id: id,
  orderStatus: status,
  createdAt: "2026-12-01T10:00:00.000Z",
  paidAt: "2026-12-01T10:00:00.000Z",
  totalPrice: 1099.5,
  itemsPrice: 999.5,
  shippingPrice: 0,
  taxPrice: 100,
  paymentInfo: { status: "succeeded" },
  shippingInfo: { address: "1 Main St", city: "Lisbon", postalCode: "1000", country: "Portugal", phoneNo: "123" },
  user: { _id: "u1", name: "Ana" },
  orderItems: [{ product: "pixel-10", name: "Pixel 10", price: 999.5, quantity: 1, image: "/x.webp" }],
  ...extra,
});
const orders = [order("o1", "Processing"), order("o2", "Shipped"), order("o3", "Delivered")];
const me = (extra = {}) => ({
  _id: "u1", name: "Ana", email: "ana@example.test", role: "user",
  avatar: { url: "/images/avatars/customer.webp" }, createdAt: "2026-10-02T00:00:00.000Z", ...extra,
});
const signedIn = (u = me()) => ({ auth: { isAuthenticated: true, loading: false, user: u } });

const mockApi = (routes) =>
  vi.spyOn(axios, "get").mockImplementation(async (url) => ({ data: routes[url] ?? {} }));

beforeEach(() => vi.restoreAllMocks());

describe("My Orders", () => {
  it("shows order cards with price, date and status, and filters by status", async () => {
    mockApi({ "/api/v1/orders/me": { orders } });
    const { container } = renderWithProviders(<ListOrders />, { state: signedIn() });
    expect(await screen.findAllByText("$1,099.50")).toHaveLength(3);
    expect(screen.getAllByText("Dec 1, 2026", { exact: false })).toHaveLength(3);
    await userEvent.click(screen.getByRole("button", { name: "Shipped (1)" }));
    expect(screen.getAllByRole("link", { name: /Pixel 10/ })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Shipped (1)" })).toHaveAttribute("aria-pressed", "true");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("shows an empty state with a link to the catalog", async () => {
    mockApi({ "/api/v1/orders/me": { orders: [] } });
    renderWithProviders(<ListOrders />, { state: signedIn() });
    expect(await screen.findByRole("heading", { name: "No orders yet" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse phones" })).toHaveAttribute("href", "/");
  });
});

describe("Order details", () => {
  const open = (o) => {
    mockApi({ [`/api/v1/order/${o._id}`]: { order: o }, "/api/v1/product/pixel-10": { product: { _id: "pixel-10", name: "Pixel 10", price: 1, images: [{ url: "" }], stock: 3 } } });
    return renderWithProviders(null, {
      state: signedIn(),
      route: `/order/${o._id}`,
      routes: <Route path="/order/:id" element={<OrderDetails />} />,
    });
  };

  it("shows a timeline, the address and a review link once delivered", async () => {
    const { container } = open(order("o3", "Delivered", { shippedAt: "2026-12-03T00:00:00.000Z", deliveredAt: "2026-12-05T00:00:00.000Z" }));
    const timeline = await screen.findByRole("list", { name: "Order progress" });
    expect(within(timeline).getByText("Dec 5, 2026")).toBeInTheDocument();
    expect(screen.getByText("1 Main St", { exact: false })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Review this phone" })).toHaveAttribute("href", "/product/pixel-10?review=1");
    expect(await axeViolations(container)).toEqual([]);
  });

  it("marks later steps pending and adds the phone to the cart on Buy again", async () => {
    const { store } = open(order("o1", "Processing"));
    const timeline = await screen.findByRole("list", { name: "Order progress" });
    expect(within(timeline).getAllByText("Pending")).toHaveLength(2);
    expect(screen.queryByRole("link", { name: "Review this phone" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Buy again" }));
    await waitFor(() => expect(store.getState().cart.cartItems).toHaveLength(1));
  });
});

describe("Profile", () => {
  it("shows stats, reviews (with the only-you note) and the latest orders", async () => {
    mockApi({
      "/api/v1/orders/me": { orders },
      "/api/v1/me/reviews": { reviews: [{ product: { _id: "pixel-10", name: "Pixel 10", image: "" }, rating: 5, comment: "Lovely", hidden: true }] },
    });
    const { container } = renderWithProviders(<Profile />, { state: signedIn(me({ demo: true, shippingInfo: orders[0].shippingInfo })) });
    expect(await screen.findByText("Only you see this")).toBeInTheDocument();
    expect(screen.getByText("$3,298.50")).toBeInTheDocument();
    expect(screen.getByText("The demo address is read-only.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit address" })).toBeNull();
    expect(screen.getAllByRole("link", { name: /Pixel 10/ }).length).toBeGreaterThan(1);
    expect(await axeViolations(container)).toEqual([]);
  });

  it("saves a new default address for a normal customer", async () => {
    mockApi({ "/api/v1/orders/me": { orders: [] }, "/api/v1/me/reviews": { reviews: [] } });
    const put = vi.spyOn(axios, "put").mockResolvedValue({ data: { user: me({ shippingInfo: { address: "9 New Rd", city: "Porto", postalCode: "4000", phoneNo: "9", country: "Portugal" } }) } });
    const { store } = renderWithProviders(<Profile />, { state: signedIn() });
    await userEvent.click(await screen.findByRole("button", { name: "Add address" }));
    await userEvent.type(screen.getByLabelText("Address"), "9 New Rd");
    await userEvent.type(screen.getByLabelText("City"), "Porto");
    await userEvent.type(screen.getByLabelText("Postal code"), "4000");
    await userEvent.type(screen.getByLabelText("Phone"), "9");
    await userEvent.selectOptions(screen.getByLabelText("Country"), "Portugal");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(put).toHaveBeenCalledWith("/api/v1/me/shipping", { shippingInfo: expect.objectContaining({ city: "Porto" }) });
    await waitFor(() => expect(store.getState().auth.user.shippingInfo.city).toBe("Porto"));
  });
});
