import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import { Route } from "react-router";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import Dashboard from "../components/admin/Dashboard";
import AdminLayout from "../components/admin/AdminLayout";
import SpecFields, { EMPTY_SPECS } from "../components/admin/SpecFields";
import { lowStock, orderKpis, revenueByMonth } from "../components/admin/dashboardStats";
import { axeViolations, phone, renderWithProviders } from "./utils";

const now = new Date();
const daysAgo = (n) => new Date(now.getTime() - n * 864e5).toISOString();
const orders = [
  { _id: "o1", user: "u1", totalPrice: 1000, orderStatus: "Processing", paidAt: daysAgo(0) },
  { _id: "o2", user: "u2", totalPrice: 500, orderStatus: "Delivered", paidAt: daysAgo(0) },
  { _id: "o3", user: "u1", totalPrice: 300, orderStatus: "Shipped", createdAt: daysAgo(400) },
];
const products = [phone({ _id: "a", name: "Empty", stock: 0 }), phone({ _id: "b", name: "Few", stock: 2 }), phone({ _id: "c", name: "Many", stock: 40 })];

describe("dashboard numbers", () => {
  it("adds up revenue per month, KPIs and low stock", () => {
    const months = revenueByMonth(orders, now);
    expect(months).toHaveLength(6);
    expect(months.at(-1)).toMatchObject({ total: 1500, count: 2 });
    expect(months.reduce((s, m) => s + m.total, 0)).toBe(1500); // the 400-day-old order is out of range
    expect(orderKpis(orders, 1800)).toEqual({ revenue: 1800, count: 3, average: 600, customers: 2, byStatus: { Processing: 1, Delivered: 1, Shipped: 1 } });
    expect(lowStock(products).map((p) => p.name)).toEqual(["Empty", "Few"]);
  });
});

describe("Dashboard page", () => {
  beforeEach(() => {
    vi.spyOn(axios, "get").mockImplementation(async (url) => {
      if (url.includes("/admin/orders")) return { data: { orders, totalAmount: 1800 } };
      if (url.includes("/admin/users")) return { data: { users: [{ _id: "u1" }, { _id: "u2" }] } };
      return { data: { products } };
    });
  });

  it("shows KPIs, the revenue chart, statuses and low stock", async () => {
    // The layout loads products and orders; the dashboard loads users.
    const { container } = renderWithProviders(null, {
      route: "/dashboard",
      routes: (
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
        </Route>
      ),
      state: { auth: { loading: false, isAuthenticated: true, user: { name: "A", role: "admin" } } },
    });
    expect(await screen.findByText("$1,800.00")).toBeInTheDocument();
    expect(screen.getByText("$600.00")).toBeInTheDocument();
    expect(screen.getByRole("table", { name: "Revenue by month" })).toBeInTheDocument();
    const low = screen.getByRole("region", { name: "Low stock" });
    expect(within(low).getByRole("link", { name: "Empty" })).toHaveAttribute("href", "/admin/product/a");
    expect(within(low).getByText("2 left")).toBeInTheDocument();
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe("SpecFields", () => {
  it("edits base, camera and optional specs", async () => {
    const onChange = vi.fn();
    renderWithProviders(<SpecFields specs={{ ...EMPTY_SPECS, battery: 5000 }} onChange={onChange} />);
    expect(screen.getByLabelText(/Battery \(mAh\)/)).toHaveValue(5000);
    await userEvent.type(screen.getByLabelText("Rear camera (MP)"), "5");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ camera: { front: 0, rear: "05" } }));
    await userEvent.selectOptions(screen.getByLabelText(/Network/), "5G");
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ network: "5G" }));
  });
});
