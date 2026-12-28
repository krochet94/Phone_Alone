import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { Route } from "react-router";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import AdminLayout from "../components/admin/AdminLayout";
import OrderList from "../components/admin/OrderList";
import ProcessOrder from "../components/admin/ProcessOrder";
import { filterOrders, itemCount, shortId, statusCounts } from "../components/admin/orderTable";
import { nextStatuses, statusSteps, stepIndex } from "../components/admin/orderStatus";
import { axeViolations, renderWithProviders } from "./utils";

const order = (o) => ({
  orderItems: [{ product: "p1", name: "Pixel 9a", price: 499, quantity: 1, image: "/p.webp" }],
  totalPrice: 499,
  orderStatus: "Processing",
  ...o,
});
const orders = [
  order({ _id: "aaa111", user: { name: "Ana Cruz", email: "ana@x.test" }, createdAt: "2026-12-01T10:00:00Z", totalPrice: 120 }),
  order({ _id: "bbb222", user: { name: "Ben Ong", email: "ben@x.test" }, createdAt: "2026-12-20T10:00:00Z", orderStatus: "Shipped", totalPrice: 900, shippedAt: "2026-12-21T10:00:00Z" }),
  order({ _id: "ccc333", user: { name: "Cy Lim", email: "cy@x.test" }, createdAt: "2026-12-10T10:00:00Z", orderStatus: "Delivered", totalPrice: 450 }),
];
const admin = { auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin" } } };

describe("order rules", () => {
  it("counts, filters, searches and sorts orders", () => {
    const ids = (list) => list.map((o) => o._id);
    expect(statusCounts(orders)).toEqual({ "": 3, Processing: 1, Shipped: 1, Delivered: 1 });
    expect(ids(filterOrders(orders))).toEqual(["bbb222", "ccc333", "aaa111"]);
    expect(ids(filterOrders(orders, { sort: "amount-desc" }))).toEqual(["bbb222", "ccc333", "aaa111"]);
    expect(ids(filterOrders(orders, { sort: "oldest" }))).toEqual(["aaa111", "ccc333", "bbb222"]);
    expect(ids(filterOrders(orders, { status: "Delivered" }))).toEqual(["ccc333"]);
    expect(ids(filterOrders(orders, { query: "ben@" }))).toEqual(["bbb222"]);
    expect(ids(filterOrders(orders, { query: "AAA1" }))).toEqual(["aaa111"]);
    expect(itemCount({ orderItems: [{ quantity: 2 }, { quantity: 1 }] })).toBe(3);
    expect(shortId("abcdef123456")).toBe("#123456");
  });

  it("only moves forward through the statuses", () => {
    expect(stepIndex("Shipped")).toBe(1);
    expect(stepIndex("odd")).toBe(0);
    expect(nextStatuses("Processing")).toEqual(["Shipped", "Delivered"]);
    expect(nextStatuses("Delivered")).toEqual([]);
    expect(statusSteps(orders[1]).map((s) => [s.state, s.date])).toEqual([
      ["done", "2026-12-20T10:00:00Z"],
      ["current", "2026-12-21T10:00:00Z"],
      ["upcoming", ""],
    ]);
  });
});

describe("admin orders pages", () => {
  beforeEach(() => {
    vi.spyOn(axios, "get").mockImplementation(async (url) => {
      if (url.includes("/admin/orders")) return { data: { orders, totalAmount: 1470 } };
      if (url.includes("/order/bbb222")) return { data: { order: orders[1] } };
      return { data: { products: [] } };
    });
  });
  afterEach(() => vi.restoreAllMocks());

  const renderAt = (route) =>
    renderWithProviders(null, {
      route,
      routes: (
        <Route element={<AdminLayout />}>
          <Route path="/admin/orders" element={<OrderList />} />
          <Route path="/admin/order/:id" element={<ProcessOrder />} />
        </Route>
      ),
      state: admin,
    });

  it("lists orders with customer, date and status chips, and filters by status", async () => {
    const { container } = renderAt("/admin/orders");
    const table = await screen.findByRole("table", { name: "All orders" });
    const row = within(table).getByRole("row", { name: /#BBB222/ });
    expect(within(row).getByText("Ben Ong")).toBeInTheDocument();
    expect(within(row).getByText("Dec 20, 2026")).toBeInTheDocument();
    expect(within(row).getByText("$900.00")).toBeInTheDocument();
    expect(within(row).getByText("Shipped")).toHaveClass("status-chip");
    expect(within(row).getByRole("link", { name: "Open order #BBB222" })).toHaveAttribute("href", "/admin/order/bbb222");
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: /Delivered 1/ }));
    expect(screen.getByRole("button", { name: /Delivered 1/ })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Showing 1 of 3 orders")).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText("Search"), "ana");
    expect(screen.getByText("No orders match these filters.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText("Showing 3 of 3 orders")).toBeInTheDocument();
  });

  it("shows the status stepper and moves the order to the next status", async () => {
    const put = vi.spyOn(axios, "put").mockResolvedValue({ data: { success: true } });
    const { container } = renderAt("/admin/order/bbb222");
    const stepper = await screen.findByRole("list", { name: "Order progress" });
    const current = within(stepper).getAllByRole("listitem").find((li) => li.getAttribute("aria-current") === "step");
    expect(current).toHaveTextContent("Shipped");
    expect(current).toHaveTextContent("Dec 21, 2026");
    expect(screen.queryByRole("button", { name: "Mark as Shipped" })).toBeNull();
    expect(await axeViolations(container)).toEqual([]);

    await userEvent.click(screen.getByRole("button", { name: "Mark as Delivered" }));
    expect(put).toHaveBeenCalledTimes(1);
    expect(put.mock.calls[0][0]).toBe("/api/v1/admin/order/bbb222");
    expect(put.mock.calls[0][1].get("status")).toBe("Delivered");
  });
});
